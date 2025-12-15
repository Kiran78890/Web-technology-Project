require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/', express.static(path.join(__dirname, '..', 'frontend')));
app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
mongoose.connect(process.env.MONGO_URI)
  .then(()=> {
    console.log('Mongo connected');
    app.listen(PORT, ()=> console.log('Server started on', PORT));
  })
  .catch(err => {
    console.error('Mongo connection error', err);
  });
