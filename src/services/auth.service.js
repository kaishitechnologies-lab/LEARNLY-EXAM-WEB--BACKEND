
const bcrypt = require("bcrypt");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { createAndSendSignupOTP } = require("./otp.service");

const SALT_ROUNDS = 12;

// Shared by student and tutor registration
async function createUser({ fullName, email, password, avatar }, role, profile) {
    console.log('data come from frontend', fullName, email, password, avatar, role, profile);
    // Check for an existing account
    const exists = await User.exists({ email });
    if (exists) {
        throw new AppError("An account with this email already exists", 409);
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Save the unverified user
    const user = await User.create({
        email,
        username: email,
        passwordHash,
        role,
        fullName,
        avatar,
        isVerified: false,
        termsAcceptedAt: new Date(),
        ...profile,
    });

    // Send signup OTP to user's email; roll back the user if it fails
    try {
        await createAndSendSignupOTP(user);

    } catch (err) {
        await User.deleteOne({ _id: user._id }).catch((cleanupErr) => 
            console.error("Failed to roll back user after OTP error:", cleanupErr)
        );
        console.error("Signup OTP failed:", err);
        throw new AppError("Couldn't send the verification email. Please try again.", 503);
    }
    
    return user;
}

async function registerStudent(data) {
    return createUser(data, "student", { studentProfile: {} });
    
}

async function registerTutor(data) {
    const { title, experienceYears, specialization, countries } = data;
    return createUser(data, "tutor", {
        tutorProfile: { title, experienceYears, specialization, countries },
    });
}

module.exports = { registerStudent, registerTutor };
