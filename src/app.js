const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const otpRoutes = require("./routes/otp.routes");
const authRoutes = require("./routes/auth.routes");
const courseRoutes = require("./routes/course.routes");
const paperRoutes = require("./routes/paper.routes");
const questionRoutes = require("./routes/question.routes");

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Knowmili API is running!",
  });
});

app.use('/api/auth', require('./routes/login.routes')); // login 
app.use("/api/auth", authRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/papers", paperRoutes);
app.use("/api", questionRoutes);

app.use('/api/countries', require('./routes/country.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/exams', require('./routes/exam.routes'));
app.use(notFound);
app.use(errorHandler);

module.exports = app;