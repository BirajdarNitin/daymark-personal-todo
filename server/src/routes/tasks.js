import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../middleware/errors.js';
import Task from '../models/Task.js';

const router = Router();
const priorities = ['low', 'medium', 'high'];

function validateTask(body, partial = false) {
  const fields = {};
  if (!partial || body.title !== undefined) {
    const title = String(body.title || '').trim();
    if (!title || title.length > 120) throw Object.assign(new Error('Task title is required and must be under 120 characters.'), { status: 400 });
    fields.title = title;
  }
  if (body.description !== undefined) {
    const description = String(body.description).trim();
    if (description.length > 2000) throw Object.assign(new Error('Description must be under 2,000 characters.'), { status: 400 });
    fields.description = description;
  }
  if (body.priority !== undefined) {
    if (!priorities.includes(body.priority)) throw Object.assign(new Error('Choose a valid priority.'), { status: 400 });
    fields.priority = body.priority;
  }
  if (body.dueAt !== undefined) {
    if (body.dueAt === '' || body.dueAt === null) fields.dueAt = null;
    else {
      const date = new Date(body.dueAt);
      if (Number.isNaN(date.getTime())) throw Object.assign(new Error('Choose a valid due date and time.'), { status: 400 });
      fields.dueAt = date;
    }
  }
  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') throw Object.assign(new Error('Completion must be true or false.'), { status: 400 });
    fields.completed = body.completed;
  }
  return fields;
}

// Every query includes the signed-in user's ID. Never trust an owner ID from the browser.
router.get('/', asyncHandler(async (req, res) => {
  const tasks = await Task.find({ owner: req.userId }).sort({ completed: 1, dueAt: 1, createdAt: -1 });
  res.json({ tasks });
}));

router.post('/', asyncHandler(async (req, res) => {
  const task = await Task.create({ ...validateTask(req.body), owner: req.userId });
  res.status(201).json({ task });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId },
    { $set: validateTask(req.body, true) },
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ task });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ message: 'Task deleted.' });
}));

export default router;
