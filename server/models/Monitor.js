const mongoose = require("mongoose");

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    method: {
      type: String,
      enum: ["GET", "HEAD"],
      default: "GET",
    },

    intervalSeconds: {
      type: Number,
      default: 60,
      min: 10,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    status: {
      type: String,
      enum: ["UP", "DOWN", "PENDING"],
      default: "PENDING",
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    responseTimeMs: {
      type: Number,
      default: null,
    },

    lastStatusCode: {
      type: Number,
      default: null,
    },

    failureMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Monitor", monitorSchema);