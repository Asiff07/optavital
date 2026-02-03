import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server as IOServer } from "socket.io";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import fs from "fs";
import Measurements from "./models/Measurement.js";
import Image from "./models/Image.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

// HTTP + Socket.io setup
const server = http.createServer(app);
const io = new IOServer(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// MongoDB connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("disconnect", () => console.log("Socket disconnected:", socket.id));
});

app.get("/api/ping", (req, res) => res.json({ message: "Server working!" }));

// ✅ POST sensor data (Save + Emit)
app.post("/api/sensor-data", async (req, res) => {
  try {
    const { sensors } = req.body;
    if (!sensors || !sensors.length)
      return res.status(400).json({ error: "Invalid data" });

    const hr_avg = sensors.reduce((a, b) => a + (b.hr || 0), 0) / sensors.length;
    const spo2_avg = sensors.reduce((a, b) => a + (b.spo2 || 0), 0) / sensors.length;
    const temp_avg = sensors.reduce((a, b) => a + (b.temp || 0), 0) / sensors.length;
    const sto2 = 100 - Math.abs(spo2_avg - 100) - Math.random() * 2;

    // Save to DB
    const measurement = new Measurements({
      sensors,
      averages: { hr_avg, spo2_avg, temp_avg, sto2 },
      timestamp: new Date(),
    });
    await measurement.save();

    // Broadcast new data
    const payload = {
      averages: { hr_avg, spo2_avg, temp_avg, sto2 },
      timestamp: measurement.timestamp,
    };

    io.emit("newData", payload);

    res.json({ message: "Data saved and broadcasted", averages: payload.averages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to handle sensor data" });
  }
});

// ✅ GET last 20 measurements
app.get("/api/sensor-data", async (req, res) => {
  try {
    const data = await Measurements.find({}).sort({ timestamp: -1 }).limit(20);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sensor data" });
  }
});

// ✅ CLOUDINARY CONFIG
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

// ✅ POST image upload
app.post("/api/upload-image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Missing image file" });

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "flap_monitor/global",
      use_filename: true,
      unique_filename: false,
    });

    fs.unlink(req.file.path, (e) => e && console.warn("Temp delete fail:", e));

    const img = new Image({
      cloudinaryUrl: result.secure_url,
      publicId: result.public_id,
      capturedAt: new Date(),
    });
    await img.save();

    const payload = {
      _id: img._id,
      cloudinaryUrl: img.cloudinaryUrl,
      publicId: img.publicId,
      capturedAt: img.capturedAt,
    };

    io.emit("newImage", payload);
    res.json({ message: "Image uploaded", cloudinaryUrl: img.cloudinaryUrl });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
});

// ✅ GET latest 10 images
app.get("/api/images", async (req, res) => {
  try {
    const images = await Image.find({}).sort({ capturedAt: -1 }).limit(10);
    res.json(images);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch images" });
  }
});

// ✅ Start Server
server.listen(PORT, "0.0.0.0", () =>
  console.log(`🚀 Server running on http://10.146.213.158:${PORT}`)
);
