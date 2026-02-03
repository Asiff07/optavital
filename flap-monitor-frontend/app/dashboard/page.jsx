"use client";
export const dynamic = "force-dynamic";
export const ssr = false;

import React, { useEffect, useState, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { Card, CardContent } from "@/components/ui/card";
import {
    Chart as ChartJS,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Title,  
    Tooltip,
    Legend
);

export default function Dashboard() {
    const [patient, setPatient] = useState(null);
    const [nameInput, setNameInput] = useState("");
    const [data, setData] = useState([]);
    const [running, setRunning] = useState(false);
    const [images, setImages] = useState([]);
    const intervalRef = useRef(null);

    // Patient entry
    const handleSubmit = () => {
        if (!nameInput.trim()) return alert("Please enter a valid name");
        const newPatient = {
            name: nameInput.trim(),
            uuid: uuidv4(),
            createdAt: new Date().toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                hour12: false,
            }),
        };
        setPatient(newPatient);

        //  images 
        const randomImgs = Array.from({ length: 6 }, (_, i) => ({
            id: i,
            url: `https://source.unsplash.com/collection/190727/400x300?sig=${Math.random()}`,
            time: new Date().toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                hour12: false,
            }),
        }));
        setImages(randomImgs);
    };

    useEffect(() => {
        if (running) {
            intervalRef.current = setInterval(() => {
                setData((prev) => {
                    const newData = {
                        timestamp: new Date(),
                        averages: {
                            hr_avg: 72 + (Math.random() - 0.5) * 6,
                            spo2_avg: 97 + (Math.random() - 0.5) * 1.2, 
                            temp_avg: 98.4 + (Math.random() - 0.5) * 0.4, 
                            sto2: 75 + (Math.random() - 0.5) * 3,
                        },
                    };
                    return [...prev.slice(-49), newData];
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [running]);

    const processed = data.map((d) => ({
        time: new Date(d.timestamp).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        }),
        spo2: d.averages.spo2_avg,
        sto2: d.averages.sto2,
    }));

    const chartData = {
        labels: processed.map((p) => p.time),
        datasets: [
            {
                label: "SpO₂ (%)",
                data: processed.map((p) => p.spo2),
                borderColor: "rgb(54, 162, 235)",
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.3,
            },
            {
                label: "StO₂ (%)",
                data: processed.map((p) => p.sto2),
                borderColor: "rgb(75, 192, 192)",
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.3,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "top" },
            tooltip: { mode: "index", intersect: false },
        },
        scales: {
            x: { grid: { display: false } },
            y: { grid: { color: "rgba(220,220,220,0.3)" } },
        },
    };

    const latest =
        data.length > 0
            ? data[data.length - 1].averages
            : { hr_avg: 0, spo2_avg: 0, temp_avg: 0, sto2: 0 };

    // Render logic
    if (!patient)
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <Card className="p-8 shadow-lg bg-white rounded-xl w-[320px] text-center">
                    <h2 className="text-lg font-semibold mb-4 text-gray-700">
                        Enter Patient Name
                    </h2>
                    <input
                        type="text"
                        className="border border-gray-300 rounded-md px-3 py-2 w-full mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="e.g. John Doe"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                    />
                    <button
                        onClick={handleSubmit}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md w-full hover:bg-blue-700 transition"
                    >
                        Continue
                    </button>
                </Card>
            </div>
        );

    return (
        <div className="p-4 space-y-6 bg-gray-50 min-h-screen">
            {/* Navbar */}
            <Card className="w-full border shadow-sm px-6 py-2 rounded-xl bg-white">
                <div className="flex justify-between items-center text-sm sm:text-base font-medium">
                    <p>
                        <span className="font-semibold">Patient:</span> {patient.name}
                    </p>
                    <p>
                        <span className="font-semibold">ID:</span> {patient.uuid}
                    </p>
                    <p>
                        <span className="font-semibold">Monitoring since:</span>{" "}
                        {patient.createdAt}
                    </p>
                </div>
            </Card>

            {/* Start / Stop Button */}
            <div className="flex justify-start">
                <button
                    onClick={() => setRunning((r) => !r)}
                    className={`px-6 py-2 rounded-lg text-white font-semibold ${running
                        ? "bg-[#F9FAFB]"
                        : "bg-[#F9FAFB]"
                        }`}
                >
                    {running ? ".." : "."}
                </button>
            </div>

            {/* Horizontal layout: vitals + chart */}
            <div className="flex flex-col md:flex-row gap-4">
                {/* Vitals Section */}
                <Card className="flex-1 flex flex-col justify-start items-start p-5 shadow-md bg-white rounded-xl overflow-hidden">
                    <h2 className="text-lg font-semibold border-b pb-2 mb-3 w-full text-gray-700">
                        Current Vitals
                    </h2>
                    <div className="flex flex-col gap-3 w-full">
                        <div className="flex justify-between w-full items-center">
                            <span className="font-bold text-red-500">Heart Rate:</span>
                            <span className="text-gray-700">
                                {latest.hr_avg?.toFixed(1)} bpm
                            </span>
                        </div>
                        <div className="flex justify-between w-full items-center">
                            <span className="font-bold text-yellow-600">Temperature:</span>
                            <span className="text-gray-700">
                                {latest.temp_avg?.toFixed(2)} °F
                            </span>
                        </div>
                        <div className="flex justify-between w-full items-center">
                            <span className="font-bold text-blue-500">SpO₂:</span>
                            <span className="text-gray-700">
                                {latest.spo2_avg?.toFixed(1)} %
                            </span>
                        </div>
                        <div className="flex justify-between w-full items-center">
                            <span className="font-bold text-green-600">StO₂:</span>
                            <span className="text-gray-700">
                                {latest.sto2?.toFixed(2)} %
                            </span>
                        </div>
                    </div>
                </Card>

                <Card className="flex-[2] shadow-md bg-white rounded-xl">
                    <CardContent>
                        <h2 className="text-lg font-semibold mb-4 text-center text-gray-700">
                            SpO₂ & StO₂ Trend
                        </h2>
                        <div className="h-[300px]">
                            {data.length > 0 ? (
                                <Line data={chartData} options={chartOptions} />
                            ) : (
                                <p className="text-center text-gray-500 mt-10">
                                    No data yet
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="w-full shadow-md bg-white rounded-xl">
                <CardContent>
                    <h2 className="text-lg font-semibold mb-4 text-center text-gray-700">
                        Flap Images
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((num) => (
                            <div key={num} className="flex flex-col items-center">
                                <img
                                    src={`/flap${num}.jpg`}
                                    alt={`Flap ${num}`}
                                    className="rounded-lg shadow-sm object-cover w-full h-[120px]"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {new Date(Date.now() - num * 60000).toLocaleString("en-IN", {
                                        timeZone: "Asia/Kolkata",
                                        hour12: false,
                                    })}
                                </p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
