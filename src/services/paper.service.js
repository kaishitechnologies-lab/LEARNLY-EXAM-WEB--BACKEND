const mongoose = require("mongoose");
const Paper = require("../models/Paper");
const AppError = require("../utils/AppError");

const SECTION_CODE_MAP = {
  vocabulary: "VOC",
  grammar: "GRM",
  reading: "RDG",
  listening: "LIS",
};

const MAX_CODE_RETRIES = 5;

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toCodeSegment(value, maxLen) {
  return String(value || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, maxLen);
}

function getSectionCode(section) {
  const normalized = String(section || "").trim().toLowerCase();
  if (SECTION_CODE_MAP[normalized]) return SECTION_CODE_MAP[normalized];
  return toCodeSegment(normalized, 3) || "GEN";
}

async function getExamById(examId) {
  if (mongoose.models.Exam) {
    return mongoose.models.Exam.findById(examId).lean();
  }
  if (!mongoose.connection.db) {
    throw new AppError("Database connection is not ready", 500);
  }
  return mongoose.connection.db
    .collection("exams")
    .findOne({ _id: new mongoose.Types.ObjectId(String(examId)) });
}

async function countPaperQuestions(paperObjectId) {
  if (mongoose.models.Question) {
    return mongoose.models.Question.countDocuments({ paperId: paperObjectId });
  }
  if (!mongoose.connection.db) {
    throw new AppError("Database connection is not ready", 500);
  }
  return mongoose.connection.db
    .collection("questions")
    .countDocuments({ paperId: paperObjectId });
}

/**
 * Generate paper code 
 * @param {string} examCodeOrName
 * @param {string} level
 * @param {string} section
 * @returns {Promise<string>}
 */
async function generatePaperCode(examCodeOrName, level, section) { 
  const examSeg = toCodeSegment(examCodeOrName, 8) || "EXAM";
  const levelSeg = toCodeSegment(level, 10) || "GEN";
  const sectionSeg = getSectionCode(section);
  const prefix = `${examSeg}-${levelSeg}-${sectionSeg}`;

  const latest = await Paper.findOne({
    paperCode: new RegExp(`^${escapeRegex(prefix)}-\\d+$`),
  })
    .sort({ paperCode: -1 })
    .select("paperCode")
    .lean();

  let nextNumber = 1;
  if (latest && latest.paperCode) {
    const suffix = latest.paperCode.split("-").pop();
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      nextNumber = parsed + 1;
    }
  }

  return `${prefix}-${String(nextNumber).padStart(4, "0")}`;
}

/**
 * Create paper 
 * 
 * @param {object} paperData
 * @param {string} examCodeOrName
 * @returns {Promise<import("mongoose").Document>}
 */

async function createPaperWithUniqueCode(paperData, examCodeOrName) {
  for (let attempt = 1; attempt <= MAX_CODE_RETRIES; attempt += 1) {
    const paperCode = await generatePaperCode(
      examCodeOrName,
      paperData.level,
      paperData.section
    );

    try {
      return await Paper.create({ ...paperData, paperCode });
    } catch (err) {
      const isPaperCodeDuplicate =
        err &&
        err.code === 11000 &&
        Boolean(err.keyPattern?.paperCode || err.keyValue?.paperCode);

      if (isPaperCodeDuplicate && attempt < MAX_CODE_RETRIES) {
        continue;
      }
      if (isPaperCodeDuplicate) {
        throw new AppError(
          "Could not generate a unique paper code. Please try again.",
          409
        );
      }
      throw err;
    }
  }

  throw new AppError(
    "Could not generate a unique paper code. Please try again.",
    409
  );
}

/**
 * Verify exam exists in levels and sections arrays
 *
 * @param {string|import("mongoose").Types.ObjectId} examId
 * @param {string} level
 * @param {string} section
 * @returns {Promise<object>} 
 */
async function validateExamLevelAndSection(examId, level, section) {
  if (!mongoose.Types.ObjectId.isValid(examId)) {
    throw new AppError("Invalid exam ID", 400);
  }

  const exam = await getExamById(examId);
  if (!exam) {
    throw new AppError("Exam not found", 404);
  }

  const targetLevel = String(level || "").trim().toLowerCase();
  const levelExists =
    Array.isArray(exam.levels) &&
    exam.levels.some((item) => String(item).trim().toLowerCase() === targetLevel);

  if (!levelExists) {
    throw new AppError(`Level "${level}" does not exist in this exam`, 400);
  }

  const targetSection = String(section || "").trim().toLowerCase();
  const sectionExists =
    Array.isArray(exam.sections) &&8
    exam.sections.some((item) => String(item).trim().toLowerCase() === targetSection);

  if (!sectionExists) {
    throw new AppError(`Section "${section}" does not exist in this exam`, 400);
  }

  return exam;
}

/**
 * Recalculates and updates "totalQuestions" - Paper document
 * 
 * @param {string|import("mongoose").Types.ObjectId} paperId
 * @returns {Promise<number>} 
 */
async function syncTotalQuestions(paperId) {
  if (!mongoose.Types.ObjectId.isValid(paperId)) {
    throw new AppError("Invalid paper ID", 400);
  }

  const paperObjectId = new mongoose.Types.ObjectId(String(paperId));
  const count = await countPaperQuestions(paperObjectId);

  const updated = await Paper.findByIdAndUpdate(
    paperObjectId,
    { totalQuestions: count },
    { new: true }
  );

  if (!updated) {
    throw new AppError("Paper not found", 404);
  }

  return count;
}

module.exports = {
  generatePaperCode,
  createPaperWithUniqueCode,
  validateExamLevelAndSection,
  syncTotalQuestions,
};
