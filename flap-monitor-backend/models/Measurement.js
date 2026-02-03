import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema({
  sensors: { type: Array, required: true },
  averages: {
    hr_avg: Number,
    spo2_avg: Number,
    temp_avg: Number,
    sto2: Number,
  },
  timestamp: { type: Date, default: Date.now },
});

const Measurements = mongoose.model("Measurements", measurementSchema);
export default Measurements;
