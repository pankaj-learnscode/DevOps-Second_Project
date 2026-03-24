"use client";
import React, { useState, useEffect } from "react";
import {
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import BottomNavbar from "@/components/BottomNavbar";
import Image from "next/image";

export default function GameResultChartPage() {
  const [gameResults, setGameResults] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [filteredResults, setFilteredResults] = useState([]);

  const fetchgamesResults = async () => {
    const response = await fetch("/api/results");
    const data = await response.json();
    setGameResults(data.results);
    setFilteredResults(data.results); // ✅ show all initially
  };

  useEffect(() => {
    fetchgamesResults();
  }, []);

  const handleSearch = async () => {
    if (!filterDate) {
      setFilterDate(gameResults);
      return;
    }

    const filtered = gameResults.filter((item) => {
      const itemDate = new Date(item.createdAt);
      const itemYearMonth = `${itemDate.getFullYear()}-${String(
        itemDate.getMonth() + 1
      ).padStart(2, "0")}`;
      return itemYearMonth === filterDate;
    });

    setFilteredResults(filtered);
  };

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black ">
        <Link href="/games" className="p-2">
          <ArrowLeftIcon className="w-6 h-6 text-white" />
        </Link>
        <h1 className="text-lg font-semibold text-white">Game Result Chart</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Date Filter Section */}
      <div className="px-4 py-4">
        <div className="flex items-center space-x-3 mb-4">
          <Image
            src="/sattaymji.png"
            alt="logo"
            width={140}
            height={140}
            className="w-15 h-15"
          />
          <span className="text-lg font-medium">Date Filter</span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex-1 px-4 py-2 bg-white  border border-black rounded-xl flex items-center space-x-2">
            <MagnifyingGlassIcon className="w-4 h-4 text-black" />
            <input
              type="month"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-black text-sm outline-none bg-transparent w-full"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-xl text-white font-medium"
          >
            Search
          </button>
        </div>
      </div>

      {/* Game Results Table */}
      <div className="px-4 pb-20 w-full">
        <div className="bg-white rounded-lg overflow-hidden">
          {/* Table Header */}
          <div className="bg-black px-4 py-3">
            <div className="grid grid-cols-5 gap-4 text-white font-semibold text-sm text-center">
              <div>Date</div>
              <div>Game</div>
              <div>Start Time</div>
              <div>End Time</div>
              <div>Result</div>
            </div>
          </div>

          {/* Table Rows */}
          <div className="overflow-y-auto overflow-x-auto w-[100vw] h-[60vh] mb-10 text-xs">
  {[...filteredResults] // create a copy so original isn't mutated
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // 🔥 newest first
    .map((result, index) => (
      <div
        key={index}
        className={`px-4 py-3 ${
          result.gameName === "Shubhlakshami"
            ? "bg-[#A120E6]"
            : result.gameName === "RAJ SHREE"
            ? "bg-[#E71FAB]"
            : result.gameName === "Golden"
            ? "bg-[#1F56E6]"
            : "bg-gray-200"
        }`}
      >
        <div className="grid grid-cols-5 gap-4 text-center">
          <div className="text-white">
            {new Date(result.createdAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </div>
          <div className="text-white text-[10px]">{result.gameName}</div>
          <div className="text-white">
            {new Date(`1970-01-01T${result.startTime}`).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </div>
          <div className="text-white">
            {new Date(`1970-01-01T${result.endTime}`).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </div>
          <div className="text-white">{result.result}</div>
        </div>
      </div>
    ))}
</div>

          
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  );
}
