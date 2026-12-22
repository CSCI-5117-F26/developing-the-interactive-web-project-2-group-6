import mongoose from 'mongoose';

const schema = new mongoose.Schema({
	endpoint: { type: String, required: true, unique: true },
	userId: { type: String, required: true, index: true },
	keys: { p256dh: { type: String, required: true }, auth: { type: String, required: true } },
	lastDay: String
});

export const Device = mongoose.model('Device', schema);
