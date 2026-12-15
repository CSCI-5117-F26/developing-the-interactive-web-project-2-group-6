import mongoose, { type InferSchemaType } from 'mongoose';

const plantSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true, index: true },
		name: { type: String, required: true, trim: true },
		species: { type: String, trim: true, default: '' },
		imageUrl: { type: String, default: '' },
		lightRequirement: {
			type: String,
			enum: ['bright_direct', 'bright_indirect', 'indirect', 'low_light'],
			required: true
		},
		waterAmount: { type: String, trim: true, default: '' },
		location: { type: String, trim: true, default: '' },
		about: { type: String, trim: true, default: '' },
		wateringSchedule: {
			frequencyDays: { type: Number, required: true, min: 1 },
			lastWateredAt: { type: Date, default: null },
			nextWateringAt: { type: Date, required: true }
		},
		fertilizerSchedule: {
			frequencyDays: { type: Number, min: 1, default: null },
			lastFertilizedAt: { type: Date, default: null },
			nextFertilizingAt: { type: Date, default: null }
		},
		snoozedUntil: { type: Date, default: null }
	},
	{ timestamps: true }
);


plantSchema.index({ userId: 1, 'wateringSchedule.nextWateringAt': 1 });

export type PlantDoc = InferSchemaType<typeof plantSchema>;

// Reuse existing model on Vite HMR reloads to avoid OverwriteModelError
export const Plant =
	(mongoose.models.Plant as mongoose.Model<PlantDoc> | undefined) ??
	mongoose.model<PlantDoc>('Plant', plantSchema);