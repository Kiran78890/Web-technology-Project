const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  monthKey: { type: String, required: true }, 
  name: { type: String, required: true },
  progress: { type: [Boolean], default: [] } 
}, { timestamps: true });

habitSchema.index({ user: 1, monthKey: 1 });

module.exports = mongoose.model('Habit', habitSchema);
