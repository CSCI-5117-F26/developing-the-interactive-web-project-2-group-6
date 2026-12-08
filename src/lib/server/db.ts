import mongoose from 'mongoose';
import { MONGODB_URI } from '$app/env/private';

export async function connectDB() {
	if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
		return mongoose.connection;
	}

	if (!MONGODB_URI) {
		throw new Error('MONGODB_URI is not set');
	}

	return mongoose.connect(MONGODB_URI);
}
