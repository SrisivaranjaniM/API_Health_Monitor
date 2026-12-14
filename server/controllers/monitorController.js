
const mongoose = require("mongoose");
const Monitor = require("../models/Monitor");
const Check = require("../models/Check");
const validateUrl = require("../utils/validateUrl");

// Create monitor
exports.createMonitor = async (req, res) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid monitor payload is required.",
      });
    }

    const { name, url, method, intervalSeconds } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof url !== "string" ||
      !url.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name and URL are required.",
      });
    }

    if (
      method !== undefined &&
      !["GET", "HEAD"].includes(method)
    ) {
      return res.status(400).json({
        success: false,
        message: "Method must be GET or HEAD.",
      });
    }

    if (
      intervalSeconds !== undefined &&
      (!Number.isInteger(intervalSeconds) || intervalSeconds < 10)
    ) {
      return res.status(400).json({
        success: false,
        message: "Interval must be at least 10 seconds.",
      });
    }

    const validation = await validateUrl(url.trim());

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const monitor = await Monitor.create({
      name: name.trim(),
      url: url.trim(),
      method: method || "GET",
      intervalSeconds: intervalSeconds ?? 60,
    });

    return res.status(201).json({
      success: true,
      data: monitor,
    });
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor data.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create monitor.",
    });
  }
};

// Get all monitors
exports.getMonitors = async (req, res) => {
  try {
    const monitors = await Monitor.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: monitors.length,
      data: monitors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve monitors.",
    });
  }
};

// Get single monitor
exports.getMonitor = async (req, res) => {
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

    return res.status(200).json({
      success: true,
      data: monitor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve monitor.",
    });
  }
};

// Update monitor
exports.updateMonitor = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID.",
      });
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid monitor payload is required.",
      });
    }

    const allowedFields = [
      "name",
      "url",
      "method",
      "intervalSeconds",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    if (
      updates.name !== undefined &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Monitor name cannot be empty.",
      });
    }

    if (
      updates.method !== undefined &&
      !["GET", "HEAD"].includes(updates.method)
    ) {
      return res.status(400).json({
        success: false,
        message: "Method must be GET or HEAD.",
      });
    }

    if (
      updates.intervalSeconds !== undefined &&
      (!Number.isInteger(updates.intervalSeconds) ||
        updates.intervalSeconds < 10)
    ) {
      return res.status(400).json({
        success: false,
        message: "Interval must be at least 10 seconds.",
      });
    }

    if (
      updates.isActive !== undefined &&
      typeof updates.isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    if (updates.url !== undefined) {
      if (typeof updates.url !== "string" || !updates.url.trim()) {
        return res.status(400).json({
          success: false,
          message: "A valid URL is required.",
        });
      }

      updates.url = updates.url.trim();

      const validation = await validateUrl(updates.url);

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }
    }

    const monitor = await Monitor.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: monitor,
    });
  } catch (error) {
    if (
      error instanceof mongoose.Error.ValidationError ||
      error instanceof mongoose.Error.CastError
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor data.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update monitor.",
    });
  }
};

// Delete monitor and its check history
exports.deleteMonitor = async (req, res) => {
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

    await Check.deleteMany({
      monitor: monitor._id,
    });

    await monitor.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Monitor and its history deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete monitor.",
    });
  }
};
