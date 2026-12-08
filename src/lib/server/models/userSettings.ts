import mongoose, { type InferSchemaType } from 'mongoose';

const userSettingsSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true, unique: true, index: true },
		location: { type: String, trim: true, default: '' },
		climate: { type: String, trim: true, default: '' },
		theme: { type: String, enum: ['light', 'dark'], default: 'light' },
		notificationsEnabled: { type: Boolean, default: true }
	},
	{ timestamps: true }
);

export type UserSettingsDoc = InferSchemaType<typeof userSettingsSchema>;

export const UserSettings =
	(mongoose.models.UserSettings as mongoose.Model<UserSettingsDoc> | undefined) ??
	mongoose.model<UserSettingsDoc>('UserSettings', userSettingsSchema);