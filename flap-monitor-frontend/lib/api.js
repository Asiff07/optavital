import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://10.146.213.158:5000";

export const getSensorData = () =>
  axios.get(`${API_BASE}/api/sensor-data`).then((r) => r.data);

export const getImages = () =>
  axios.get(`${API_BASE}/api/images`).then((r) => r.data);

export default API_BASE;
