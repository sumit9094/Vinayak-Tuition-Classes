import mongoose, { Schema } from 'mongoose';

const PushSubscriptionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    userType: {
      type: String,
      enum: ['student', 'staff'],
      required: true,
    },
    role: {
      type: String,
      required: false,
    },
    endpoint: {
      type: String,
      required: true,
    },
    keys: {
      p256dh: {
        type: String,
        required: true,
      },
      auth: {
        type: String,
        required: true,
      },
    },
    applicationServerKeyHash: {
      type: String,
      required: false,
    },
    userAgent: {
      type: String,
      required: false,
    },
    lastSeen: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.PushSubscription || mongoose.model('PushSubscription', PushSubscriptionSchema);
