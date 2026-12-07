const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(helmet());

// CORS - allow only the frontend to call the API
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // allows cookies
  })
);

app.use(express.json({ limit: "10kb" }));

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Knowmili API is running!' });
});

app.use('/api/auth', require('./routes/login.routes')); // login 
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;