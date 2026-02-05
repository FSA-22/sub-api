import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subscription name is required'],
      trim: true,
      minLength: 3,
      maxLength: 100,
    },
    price: {
      type: Number,
      required: [true, 'Subscription price is required'],
      min: [0, 'Price must be a positive number (> 0)'],
    },

    currency: {
      type: String,
      required: [true, 'Currency is required'],
      enum: ['USD', 'EUR', 'GBP', 'NGN', 'AUD'],
      default: 'NGN',
    },
    frequency: {
      type: String,
      required: [true, 'Subscription frequency is required'],
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'monthly',
    },
    category: {
      type: String,
      required: [true, 'Subscription category is required'],
      enum: ['entertainment', 'education', 'productivity', 'health', 'other'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'crypto'],
      trim: true,
    },
    status: {
      type: String,
      required: [true, 'Subscription status is required'],
      enum: ['active', 'canceled', 'expired'],
      default: 'active',
    },

    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
      validator: function (value) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return value <= today;
      },
      message: 'Start date must be today or in the past',
    },

    renewalDate: {
      type: Date,
      // required: [true, 'Start date is required'],
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: 'Renewal date must be after start date',
      },
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Associated user is required'],
      index: true,
    },
  },
  { timestamps: true },
);

subscriptionSchema.pre('save', function (next) {
  if (!this.renewalDate) {
    const renewalPeriods = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
    };

    this.renewalDate = new Date(this.startDate);
    this.renewalDate.setDate(
      this.renewalDate.getDate() + renewalPeriods[this.frequency],
    );
  }

  if (this.renewalDate < new Date()) {
    this.status = 'expired';
  }

  next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
