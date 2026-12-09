const mongoose = require("mongoose");
const { MAX_EXPERIENCE_YEARS } = require("../constants/user.constants");

// Embedded: studentProfile
const studentProfileSchema = new mongoose.Schema(
    {
        targetCountry: { type: String, trim: true },
        targetExam: { type: String, trim: true },
        targetLevel: { type: String, trim: true },
        focusSkills: { type: [String], default: [] },
        dailyGoalMins: { type: Number, min: 0 },
        streakCurrent: { type: Number, default: 0, min: 0 },
    },
    { _id: false }
);

// Embedded: tutorProfile
const tutorProfileSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true },
        experienceYears: { type: Number, min: 0, max: MAX_EXPERIENCE_YEARS },
        specialization: { type: String, trim: true },
        countries: { type: [String], default: [] },
        teachingLevels: {type: [String], default: [] },
        ratingAvg: { type: Number, default: 0, min: 0, max:5 },
    },
    { _id: false }
);

// users
const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true, 
            lowercase: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
            select: false, // never returned in queries unless asked for
        },
        role: {
            type: String,
            enum: ["student", "tutor"],
            required: [true, "Role is required"],
        },
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
        },
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true, 
            lowercase: true,
            trim: true,
        },
        phone: { type: String, trim: true },
        avatar: { type: String, trim: true },
        country: { type: String, trim: true },
        bio: { type: String, trim: true, maxlength: 500 },

        isVerified: { type: Boolean, default: false },
        termsAcceptedAt: { type: Date },

        // role selection
        studentProfile: { type: studentProfileSchema, default: undefined },
        tutorProfile: { type: tutorProfileSchema, default: undefined },
    },
    {
        collection: "users",
        timestamps: true,
        toJSON: {
            transform(doc, ret) {
                delete ret.passwordHash;
                delete ret.__v;
                return ret;
            },
        },
    }
);

module.exports = mongoose.model("User", userSchema);