import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { asyncHandler } from '../middleware/errors.js';
import User from '../models/User.js';

const router = Router();
const shape = (user) => ({ id: user.id, name: user.name, email: user.email });

router.get('/me', asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'Account not found.' });
  res.json({ user: shape(user) });
}));

router.patch('/me', asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2 || name.length > 60) return res.status(400).json({ message: 'Name must be 2 to 60 characters.' });
  const user = await User.findByIdAndUpdate(req.userId, { name }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: 'Account not found.' });
  res.json({ user: shape(user) });
}));

router.patch('/password', asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (newPassword.length < 8 || newPassword.length > 72) return res.status(400).json({ message: 'New password must be 8 to 72 characters.' });
  const user = await User.findById(req.userId).select('+password');
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({ message: 'Current password is incorrect.' });
  }
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password updated successfully.' });
}));

export default router;
