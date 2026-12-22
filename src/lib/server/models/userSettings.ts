import mongoose, { type InferSchemaType } from 'mongoose';
import { THEMES, DEFAULT_SETTINGS } from '#lib/settings.ts';

const userSettingsSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true, unique: true },
		timezone: { type: String, default: DEFAULT_SETTINGS.timezone },
		theme: { type: String, enum: [...THEMES], default: DEFAULT_SETTINGS.theme },
		notificationsEnabled: { type: Boolean, default: DEFAULT_SETTINGS.notificationsEnabled }
	},
	{ timestamps: true }
);

export type UserSettingsDoc = InferSchemaType<typeof userSettingsSchema>;

export const UserSettings =
	(mongoose.models.UserSettings as mongoose.Model<UserSettingsDoc> | undefined) ??
	mongoose.model<UserSettingsDoc>('UserSettings', userSettingsSchema);