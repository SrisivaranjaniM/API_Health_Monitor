
const axios = require("axios");
const mongoose = require("mongoose");
const Monitor = require("../models/Monitor");
const Check = require("../models/Check");
const validateUrl = require("../utils/validateUrl");

class UrlValidationError extends Error {}

// Shared check logic for manual and automatic monitoring
const checkMonitor = async (monitor) => {
  const validation = await validateUrl(monitor.url);

  if (!validation.valid) {
    throw new UrlValidationError(validation.message);
  }

  const startTime = Date.now();

  let status = "DOWN";
  let statusCode = null;
  let errorMessage = null;

  try {
    const response = await axios({
      method: monitor.method,
      url: monitor.url,
      timeout: 10000,
      validateStatus: () => true,
      maxRedirects: 0,
    });

    statusCode = response.status;
    status =
      statusCode >= 200 && statusCode < 400
        ? "UP"
        : "DOWN";
  } catch (error) {
    errorMessage = error.code || error.message;
  }

  const responseTimeMs = Date.now() - startTime;

  const check = await Check.create({
    monitor: monitor._id,
    status,
    responseTimeMs,
    statusCode,
    error: errorMessage,
  });

  monitor.status = status;
  monitor.lastCheckedAt = check.checkedAt;
  monitor.responseTimeMs = responseTimeMs;
  monitor.lastStatusCode = statusCode;
  monitor.failureMessage = errorMessage;

  await monitor.save();

  return check;
};

// Manual health check
exports.runCheck = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID.",
      });
    }

    const monitor = await Monitor.findById(req.params.id);

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found.",
      });
    }

    const check = await checkMonitor(monitor);

    return res.status(200).json({
      success: true,
      data: {
        monitor,
        check,
      },
    });
  } catch (error) {
    if (error instanceof UrlValidationError) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Health check failed.",
    });
  }
};

// Get check history
exports.getCheckHistory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID.",
      });
    }

    const monitor = await Monitor.findById(req.params.id);

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found.",
      });
    }

    const checks = await Check.find({
      monitor: monitor._id,
    })
      .sort({ checkedAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      count: checks.length,
      data: checks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve check history.",
    });
  }
};

// Export shared function for scheduler
exports.checkMonitor = checkMonitor;
