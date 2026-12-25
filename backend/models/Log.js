const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    environment: {
      type: String,
      enum: ['dev', 'staging', 'prod'],
      trim: true,
    },
    version: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    action: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      trim: true,
      default: 'other',
      maxlength: 100,
    },
    status: {
      type: String,
      trim: true,
      enum: ['healthy', 'degraded', 'down'],
    },
    user: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

module.exports = mongoose.model('Log', logSchema);
