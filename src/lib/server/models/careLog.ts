import mongoose, { type InferSchemaType } from 'mongoose';

const careLogSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true, index: true },
		plantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plant', required: true, index: true },
		actionType: {
			type: String,
			enum: ['watered', 'fertilized', 'skipped'],
			required: true
		},
		completedAt: { type: Date, default: Date.now, required: true },
		notes: { type: String, trim: true, default: '' },
		progressPhotoUrl: { type: String, default: '' }
	},
	{ timestamps: true }
);

careLogSchema.index({ userId: 1, completedAt: -1 });

export type CareLogDoc = InferSchemaType<typeof careLogSchema>;

export const CareLog =
	(mongoose.models.CareLog as mongoose.Model<CareLogDoc> | undefined) ??
	mongoose.model<CareLogDoc>('CareLog', careLogSchema);