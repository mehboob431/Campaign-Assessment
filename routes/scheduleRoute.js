import express from "express";
import {
    scheduleCampaign,
    updateSchedule,
    fetchSchedules,
    cancelCampaign
} from '../scheduler/schedulerManager.js';

const router = express.Router();

// Create Schedule
router.post("/add-schedule", (req, res) => {
    try {
        const { campaignId, startTime, interval } = req.body;
        scheduleCampaign({ campaignId, startTime, interval });
        res.json({ message: "Campaign scheduled successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Update Schedule (Runtime Update)
router.put("/schedule/:id", (req, res) => {
    try {
        const { startTime, interval } = req.body;
        updateSchedule(req.params.id, startTime, interval);
        res.json({ message: "Schedule updated successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Fetch Schedules (with filters)
router.get("/get-schedule", async (req, res) => {
    try {
        const data = await fetchSchedules(req.query);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Cancel Campaign
router.delete("/schedule/:id", (req, res) => {
    cancelCampaign(req.params.id);
    res.json({ message: "Campaign cancelled" });
});


export default router;
