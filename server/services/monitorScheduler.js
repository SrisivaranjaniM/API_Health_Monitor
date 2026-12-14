
const cron = require("node-cron");
const Monitor = require("../models/Monitor");
const { checkMonitor } = require("../controllers/checkController");

const runningChecks = new Set();

const startMonitorScheduler = () => {
  console.log("Automatic monitoring scheduler started.");

  // Check every 10 seconds for monitors that are due
  cron.schedule("*/10 * * * * *", async () => {
    try {
      const monitors = await Monitor.find({
        isActive: true,
      });

      const now = Date.now();

      for (const monitor of monitors) {
        const lastChecked = monitor.lastCheckedAt
          ? new Date(monitor.lastCheckedAt).getTime()
          : 0;

        const intervalMs = monitor.intervalSeconds * 1000;
        const isDue = now - lastChecked >= intervalMs;

        if (!isDue || runningChecks.has(monitor._id.toString())) {
          continue;
        }

        const monitorId = monitor._id.toString();
        runningChecks.add(monitorId);

        try {
          await checkMonitor(monitor);
          console.log(`Automatic check completed: ${monitor.name}`);
        } catch (error) {
          console.error(
            `Automatic check failed for ${monitor.name}:`,
            error.message
          );
        } finally {
          runningChecks.delete(monitorId);
        }
      }
    } catch (error) {
      console.error("Scheduler error:", error.message);
    }
  });
};

module.exports = startMonitorScheduler;
