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

async function countCoursesUsingPaper(paperObjectId) {
  if (mongoose.models.Course) {
    return mongoose.models.Course.countDocuments({ paperIds: paperObjectId });
  }
  if (!mongoose.connection.db) {
    throw new AppError("Database connection is not ready", 500);
  }
  return mongoose.connection.db
    .collection("courses")
    .countDocuments({ paperIds: paperObjectId });
}

// Returns the level and exam - N5,Voc
function findCanonical(list, value) {
  const target = String(value || "").trim().toLowerCase();
  return (list || []).find((item) => String(item).trim().toLowerCase() === target);
}

// getOwner
async function getOwnedPaper(paperId, tutorId) {
  if (!mongoose.Types.ObjectId.isValid(paperId)) {
    throw new AppError("Invalid paper ID", 400);
  }

  const paper = await Paper.findById(paperId);
  if (!paper) {
    throw new AppError("Paper not found", 404);
  }

  if (String(paper.tutorId) !== String(tutorId)) {
    throw new AppError("You do not have permission to modify this paper", 403);
  }

  return paper;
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
    Array.isArray(exam.sections) &&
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

const UPDATABLE_FIELDS = [
  "title",
  "level",
  "section",
  "difficulty",
  "durationMins",
  "passMarkPercent",
];

/**
 * @param {string} tutorId
 * @param {object} data 
 * @returns {Promise<import("mongoose").Document>}
 */
async function createPaper(tutorId, data) {
  const exam = await validateExamLevelAndSection(data.examId, data.level, data.section);

  return createPaperWithUniqueCode(
    {
      examId: data.examId,
      tutorId,
      title: data.title,
      level: findCanonical(exam.levels, data.level) || data.level,
      section: data.section,
      difficulty: data.difficulty,
      durationMins: data.durationMins,
      passMarkPercent: data.passMarkPercent,
      status: "Draft",
      totalQuestions: 0,
      ratingAvg: 0,
    },
    exam.name
  );
}

/**

 * @param {string} paperId
 * @param {string} tutorId
 * @param {object} data 
 * @returns {Promise<import("mongoose").Document>}
 */
async function updatePaper(paperId, tutorId, data) {
  const paper = await getOwnedPaper(paperId, tutorId);

  const sameText = (a, b) =>
    String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

  const levelChanged = data.level !== undefined && !sameText(data.level, paper.level);
  const sectionChanged = data.section !== undefined && !sameText(data.section, paper.section);

  const updates = {};
  for (const field of UPDATABLE_FIELDS) {
    if (data[field] !== undefined) updates[field] = data[field];
  }

  if (levelChanged || sectionChanged) {
    const exam = await validateExamLevelAndSection(
      paper.examId,
      updates.level ?? paper.level,
      updates.section ?? paper.section
    );
    if (updates.level !== undefined) {
      updates.level = findCanonical(exam.levels, updates.level) || updates.level;
    }
  }

  paper.set(updates);
  await paper.save();
  return paper;
}

/**
 * @param {string} paperId
 * @param {string} tutorId
 * @returns {Promise<void>}
 */
async function deletePaper(paperId, tutorId) {
  const paper = await getOwnedPaper(paperId, tutorId);

  const questionCount = paper.totalQuestions > 0 ? paper.totalQuestions : await countPaperQuestions(paper._id);
  if (questionCount > 0) {
    throw new AppError("Cannot delete a paper that has questions. Remove its questions first.", 409);
  }

  const courseCount = await countCoursesUsingPaper(paper._id);
  if (courseCount > 0) {
    throw new AppError("Cannot delete a paper that is used in a course. Remove it from the course first.", 409);
  }

  await Paper.deleteOne({ _id: paper._id });
}

function buildPaperFilterQuery(filters = {}, baseQuery = {}) {
  const query = {};
  if (filters.examId) query.examId = filters.examId;
  if (filters.level) query.level = String(filters.level).trim();
  if (filters.section) query.section = String(filters.section).trim().toLowerCase();
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.status) query.status = filters.status;
  return { ...query, ...baseQuery };
}

async function listPapers(query, { page: rawPage, limit: rawLimit } = {}) {
  const page = Math.max(Number(rawPage) || 1, 1);
  const limit = Math.min(Math.max(Number(rawLimit) || 20, 1), 100);

  const [papers, total] = await Promise.all([
    Paper.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Paper.countDocuments(query),
  ]);

  return {
    papers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

/**
 * @param {string} tutorId
 * @param {object} [filters] 
 * @returns {Promise<{ papers: object[], pagination: object }>}
 */
async function getTutorPapers(tutorId, filters = {}) {
  const query = buildPaperFilterQuery(filters, { tutorId });
  return listPapers(query, filters);
}

/**
 * Publishes a paper- status-> Published
 * Blocks publishing with zero questions
 *
 * @param {string} paperId
 * @param {string} tutorId
 * @returns {Promise<import("mongoose").Document>}
 */
async function publishPaper(paperId, tutorId) {
  const paper = await getOwnedPaper(paperId, tutorId);

  if (paper.status === "Published") {
    return paper;
  }

  const questionCount =
    paper.totalQuestions > 0 ? paper.totalQuestions : await countPaperQuestions(paper._id);
  if (questionCount === 0) {
    throw new AppError("Add at least one question before publishing", 400);
  }

  paper.status = "Published";
  await paper.save();
  return paper;
}

/**
 * Unpublishes a paper owned by the tutor back to "Draft".
 *
 * @param {string} paperId
 * @param {string} tutorId
 * @returns {Promise<import("mongoose").Document>}
 */
async function unpublishPaper(paperId, tutorId) {
  const paper = await getOwnedPaper(paperId, tutorId);

  if (paper.status === "Draft") {
    return paper;
  }

  paper.status = "Draft";
  await paper.save();
  return paper;
}

/**
 * Lists published papers 
 * @param {object} [filters] 
 * @returns {Promise<{ papers: object[], pagination: object }>}
 */
async function getPublishedPapers(filters = {}) {
  const query = buildPaperFilterQuery(filters, { status: "Published" });
  return listPapers(query, filters);
}

/**
 * Fetches papers 
 * @param {string} paperId
 * @param {object|null} [requester] 
 * @returns {Promise<object>}
 */
async function getPaperById(paperId, requester = null) {
  if (!mongoose.Types.ObjectId.isValid(paperId)) {
    throw new AppError("Invalid paper ID", 400);
  }

  const paper = await Paper.findById(paperId).lean();
  if (!paper) {
    throw new AppError("Paper not found", 404);
  }

  if (paper.status !== "Published") {
    const isOwner = requester?.id && String(requester.id) === String(paper.tutorId);
    if (!isOwner) {
      throw new AppError("Paper not found", 404);
    }
  }

  return paper;
}

module.exports = {
  generatePaperCode,
  createPaperWithUniqueCode,
  validateExamLevelAndSection,
  syncTotalQuestions,
  createPaper,
  updatePaper,
  deletePaper,
  getTutorPapers,
  publishPaper,
  unpublishPaper,
  getPublishedPapers,
  getPaperById,
};
