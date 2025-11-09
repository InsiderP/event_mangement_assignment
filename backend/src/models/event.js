import mongoose from 'mongoose'

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true},
    description: { type: String, default: '' },
    profileIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true }],
    timezone: { type: String, required: true, default: 'UTC' },
    startUtc: { type: Date, required: true },
    endUtc: { type: Date, required: true },
    createdAtUtc: { type: Date, default: () => new Date() },
    updatedAtUtc: { type: Date, default: () => new Date() },
  },
  { timestamps: false }
);

export const Event = mongoose.models.Event || mongoose.model('Event', EventSchema)


