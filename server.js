import express from "express";
import scheduleRoutes from "./routes/scheduleRoute.js";

const app = express();

app.use(express.json());
app.use("/api", scheduleRoutes);

app.listen(3000, () => {
    console.log("✅ Server running on port 3000");
});
