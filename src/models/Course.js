
const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    tutorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
      index: true,
    },

    paperIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Paper",
      },
    ],

    title: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      required: true,
      trim: true,
    },

    enrolledCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { collection: "courses", timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
