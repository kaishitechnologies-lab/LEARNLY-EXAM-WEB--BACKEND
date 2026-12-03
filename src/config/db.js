const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");

mongoose.set("sanitizeFilter", true);

async function connectDB() {
    if (!process.env.MONGO_URI) {
        console.eroor("MONGO_URI is missing in .env");
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected: ${conn.connection.name}`);

    } catch (err) {
         console.error("MongoDB connection failed:", err.message);
        process.exit(1);

    }
    
}

module.exports = connectDB;