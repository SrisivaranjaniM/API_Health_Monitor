
const express = require("express");
const router = express.Router();

const {
  createMonitor,
  getMonitors,
  getMonitor,
  updateMonitor,
  deleteMonitor,
} = require("../controllers/monitorController");

const {
  runCheck,
  getCheckHistory,
} = require("../controllers/checkController");

router.route("/")
  .post(createMonitor)
  .get(getMonitors);

router.route("/:id")
  .get(getMonitor)
  .put(updateMonitor)
  .delete(deleteMonitor);

router.post("/:id/check", runCheck);
router.get("/:id/history", getCheckHistory);

module.exports = router;
