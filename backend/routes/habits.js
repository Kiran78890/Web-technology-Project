const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Habit = require('../models/Habit');

// create a habit for a user+month
router.post('/', auth, async (req, res) => {
  try {
    const { monthKey, name, daysCount } = req.body;
    if (!monthKey || !name) return res.status(400).json({ error: 'monthKey & name required' });
    const days = parseInt(daysCount || 30, 10);
    const arr = new Array(days).fill(false);
    const habit = await Habit.create({ user: req.user._id, monthKey, name, progress: arr });
    res.json(habit);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.get('/:monthKey', auth, async (req, res) => {
  try {
    const monthKey = req.params.monthKey;
    const habits = await Habit.find({ user: req.user._id, monthKey }).lean();
    res.json(habits);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// toggle or set a specific day's progress: body
router.put('/:id/progress', auth, async (req, res) => {
  try {
    const { dayIndex, value } = req.body;
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    if (dayIndex >= habit.progress.length) {
      const diff = dayIndex - habit.progress.length + 1;
      habit.progress = habit.progress.concat(new Array(diff).fill(false));
    }
    habit.progress[dayIndex] = !!value;
    await habit.save();
    res.json(habit);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// delete habit
router.delete('/:id', auth, async (req, res) => {
  try {
    const h = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!h) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// analysis route
router.get('/analysis/:monthKey', auth, async (req, res) => {
  try {
    const monthKey = req.params.monthKey;
    const habits = await Habit.find({ user: req.user._id, monthKey }).lean();
    const days = habits.length ? habits[0].progress.length : 30;
    const daily = new Array(days).fill(0);
    let totalCells = 0, completed = 0;
    habits.forEach(h => {
      for (let i=0;i<h.progress.length;i++) {
        if (h.progress[i]) { daily[i]++; completed++; }
        totalCells++;
      }
    });
    // best habit
    let bestName = '-';
    let bestVal = -1;
    habits.forEach(h => {
      const val = h.progress.reduce((a,b) => a + (b ? 1 : 0), 0);
      if (val > bestVal) { bestVal = val; bestName = h.name; }
    });
    const overall = totalCells === 0 ? 0 : Math.round((completed / totalCells) * 100);
    // longest streak
    let longest = 0, cur = 0;
    for (let i=0;i<daily.length;i++) {
      if (daily[i] > 0) { cur++; longest = Math.max(longest, cur); } else cur = 0;
    }
    res.json({ daily, overall, bestName: bestVal>0 ? bestName : '-', longest });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
