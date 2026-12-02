const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
// Simple Password Protection
app.use((req, res, next) => {
  const adminPass = process.env.ADMIN_PASSWORD;
  if (!adminPass) return next(); // Skip if no password is set

  const auth = req.headers.authorization;
  if (!auth) {
    res.set('WWW-Authenticate', 'Basic realm="House Maintenance Portal"');
    return res.status(401).send('Authentication required.');
  }

  const [, encoded] = auth.split(' ');
  const [, password] = Buffer.from(encoded, 'base64').toString().split(':');

  if (password === adminPass) return next();
  res.set('WWW-Authenticate', 'Basic realm="House Maintenance Portal"');
  return res.status(401).send('Invalid password.');
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('🚀 Successfully connected to MongoDB Atlas!'))
  .catch(err => console.error('❌ Database connection error:', err));

// Basic Route for testing
app.get('/api/status', (req, res) => {
  res.json({ message: 'House Maintenance API is running smoothly.' });
});
app.use('/api/tasks', require('./routes/tasks'));
app.use(express.static('public'));


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
