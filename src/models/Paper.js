const mongoose = require("mongoose");
const {
  PAPER_DIFFICULTIES,
  PAPER_STATUSES,
  PAPER_CODE_MAX,
  PAPER_TITLE_MAX,
  MIN_DURATION_MINS,
  MAX_DURATION_MINS,
  MIN_PASS_MARK,
  MAX_PASS_MARK,
} = require("../constants/paper.constants");

const paperSchema = new mongoose.Schema(
  {
    paperCode: {
      type: String,
      required: [true, "Paper code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [PAPER_CODE_MAX, `Paper code must be at most ${PAPER_CODE_MAX} characters`],
    },

    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: [true, "Exam ID is required"],
      index: true,
    },

    tutorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Tutor ID is required"],
      index: true,
    },

    title: {
      type: String,
      required: [true, "Paper title is required"],
      trim: true,
      maxlength: [PAPER_TITLE_MAX, `Title must be at most ${PAPER_TITLE_MAX} characters`],
    },

    level: {
      type: String,
      required: [true, "Level is required"],
      trim: true,
    },

    section: {
      type: String,
      required: [true, "Section is required"],
      trim: true,
      lowercase: true,
    },

    difficulty: {
      type: String,
      enum: PAPER_DIFFICULTIES,
      required: [true, "Difficulty is required"],
    },

    durationMins: {
      type: Number,
      required: [true, "Duration is required"],
      min: [MIN_DURATION_MINS, `Duration must be at least ${MIN_DURATION_MINS} minute`],
      max: [MAX_DURATION_MINS, `Duration must be at most ${MAX_DURATION_MINS} minutes`],
    },

    totalQuestions: {
      type: Number,
      default: 0,
      min: [0, "Total questions cannot be negative"],
    },

    passMarkPercent: {
      type: Number,
      required: [true, "Pass mark percent is required"],
      min: [MIN_PASS_MARK, `Pass mark must be at least ${MIN_PASS_MARK}%`],
      max: [MAX_PASS_MARK, `Pass mark must be at most ${MAX_PASS_MARK}%`],
    },

    status: {
      type: String,
      enum: PAPER_STATUSES,
      default: "Draft",
    },

    ratingAvg: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot exceed 5"],
    },
  },
  {
    collection: "papers",
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

paperSchema.index({ examId: 1, level: 1, section: 1, status: 1 });
paperSchema.index({ tutorId: 1, status: 1 });

module.exports = mongoose.model("Paper", paperSchema);
