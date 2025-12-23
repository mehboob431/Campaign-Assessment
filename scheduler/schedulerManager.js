import fs from "fs";
import path from "path";
const dataFilePath = path.resolve("data/schedules.json");

// Ensure file exists
if (!fs.existsSync(dataFilePath)) {
    fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
    fs.writeFileSync(dataFilePath, "[]");
}

const readData = () => {
    return JSON.parse(fs.readFileSync(dataFilePath, "utf-8"));
};

const writeData = (data) => {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
};

/* ================= IN-MEMORY SCHEDULER ================= */

const schedules = new Map();

/* ================= EXECUTION ================= */

const executeCampaign = async (campaignId) => {
    console.log(
        `🚀 Campaign Executed: ${campaignId} at ${new Date().toLocaleTimeString()}`
    );
};

/* ================= CREATE ================= */

const scheduleCampaign = async ({ campaignId, startTime, interval }) => {
    const data = readData();

    // Remove existing schedule (runtime)
    if (schedules.has(campaignId)) {
        clearTimeout(schedules.get(campaignId).timeoutId);
        schedules.delete(campaignId);
    }

    // Remove old file entry if exists
    const filtered = data.filter(c => c.campaignId !== campaignId);

    const now = Date.now();
    let delay = new Date(startTime).getTime() - now;
    if (delay < 0) delay = 0;

    const timeoutId = setTimeout(async function run() {
        await executeCampaign(campaignId);

        const newTimeoutId = setTimeout(run, interval);

        schedules.set(campaignId, {
            campaignId,
            startTime,
            interval,
            timeoutId: newTimeoutId,
            status: "running"
        });
    }, delay);

    const campaign = {
        campaignId,
        startTime,
        interval,
        status: "scheduled"
    };

    filtered.push(campaign);
    writeData(filtered);

    schedules.set(campaignId, {
        ...campaign,
        timeoutId
    });

    return { message: "Campaign scheduled successfully" };
};

/* ================= UPDATE ================= */

const updateSchedule = async (campaignId, newStartTime, newInterval) => {
    const data = readData();
    const exists = data.find(c => c.campaignId === campaignId);

    if (!exists) throw new Error("Campaign not found");

    return await scheduleCampaign({
        campaignId,
        startTime: newStartTime,
        interval: newInterval
    });
};

/* ================= READ ================= */

const fetchSchedules = async (filters = {}) => {
    let data = readData();

    if (filters.campaignId) {
        data = data.filter(c => c.campaignId === filters.campaignId);
    }

    if (filters.status) {
        data = data.filter(c => c.status === filters.status);
    }

    return data;
};

/* ================= DELETE ================= */

const cancelCampaign = async (campaignId) => {
    const data = readData();

    if (!data.find(c => c.campaignId === campaignId)) {
        throw new Error("Campaign not found");
    }

    // Stop runtime scheduler
    if (schedules.has(campaignId)) {
        clearTimeout(schedules.get(campaignId).timeoutId);
        schedules.delete(campaignId);
    }

    const newData = data.filter(c => c.campaignId !== campaignId);
    writeData(newData);

    return { message: "Campaign cancelled successfully" };
};

export {
    scheduleCampaign,
    updateSchedule,
    fetchSchedules,
    cancelCampaign
};
