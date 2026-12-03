require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(() => { console.log('MongoDB connected to:', mongoose.connection.name); process.exit(0); })
  .catch((err) => { console.error('Failed:', err.message); process.exit(1); });