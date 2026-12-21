const mongoose = require("mongoose");
const { OPTION_IDS, OPTIONS_MIN } = require("../constants/question.constants");

// Embedded: answer option
const optionSchema = new mongoose.Schema(
    {
        id: { 
            type: String, 
            required: [true, "Option id is required"],
            enum: OPTION_IDS,
            trim: true,
        },

        text: {
            type: String,
            required: [true, "Option text is required"],
            trim: true,
        },
    },
    { _id: false },
);

// Embedded: example
const exampleSchema = new mongoose.Schema(
    {
        japanese: {
            type: String,
            required: [true, "Japanese example is required"],
            trim: true,
        },

        english: {
            type: String,
            required: [true, "English example is required"],
            trim: true,
        },
    },
    { _id: false },
);

// questions
const questionSchema = new mongoose.Schema(
    {
        paperId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Paper",
            required: [true, "Paper id is required"],
            index: true,
        },

        tutorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Tutor id is required"],
        },

        prompt: {
            type: String,
            required: [true, "Prompt is required"],
            trim: true,
        },

        sentence: {
            type: String,
            trim: true,
            default: "",
        },

        options: {
            type: [optionSchema],
            validate: {
                validator: (options) => options.length >= OPTIONS_MIN && options.length <= OPTION_IDS.length,
                message: `Between ${OPTIONS_MIN} and ${OPTION_IDS.length} options are required`,
            },
        },

        correctOptionId: {
            type: String,
            required: [true, "Correct option id is required"],
            enum: OPTION_IDS,
            trim: true,
        },

        explanation: { 
            type: String,
            required: [true, "Explanation is required"], 
            trim: true 
        },

        example: { 
            type: exampleSchema,
            required: [true, "Example is required"], 
        },

        audioUrl: { type: String, trim: true },
        transcript: { type: String, trim: true },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Question", questionSchema);