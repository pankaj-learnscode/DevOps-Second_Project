// AdminDashboard.jsx
"use client"
import React, { useState, useEffect } from "react";

export default function AdminDashboard() {
  const [admindetails, setAdmindetails] = useState();
  const [users, setUsers] = useState();
  const [games, setGames] = useState();
  const [bets, setBets] = useState();
  const [betamount, setBetAmount] = useState();
  const [winings, setWinings] = useState();

  const fetchAdminDetails = async () => {
    const response = await fetch('/api/agent');
    const data = await response.json();
    setAdmindetails(data[0]);
  };

  const fetchUsers = async () => {
    const res = await fetch('/api/getAgentUsers');
    const data = await res.json();
    setUsers(data.data);
  };

  const fetchGames = async () => {
    const res = await fetch('/api/games');
    const data = await res.json();
    const livegames = data?.games?.filter(game => game.isActive === true);
    setGames(livegames);
  };

  const fetchBets = async () => {
    const res = await fetch('/api/bet');
    const data = await res.json();
    const totalBetAmount = data?.bets?.reduce((total, bet) => total + bet.betAmount, 0);
    setBets(data.bets);
    setBetAmount(totalBetAmount);
  };

  const fetchWinings = async () => {
    const res = await fetch("/api/bet");
    const data = await res.json();
    const winings = data?.bets?.filter(won => won.status === 'won');
    const totalWinings = winings?.reduce((total, bet) => total + bet.winAmount, 0);
    setWinings(totalWinings);
  };

  useEffect(() => { fetchAdminDetails(); }, []);
  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => { fetchGames(); }, []);
  useEffect(() => { fetchBets(); }, []);
  useEffect(() => { fetchWinings(); }, []);

  const stats = [
    { title: "Total Users", value: users?.length || "N/A" },
    { title: "Total Bets", value: bets?.length || "N/A" },
    { title: "Live Game Status", value: games?.length || "N/A" },
    { title: "Total Bet Amount", value: betamount || "N/A" },
    { title: "Total Winings", value: winings || "N/A" },
    { title: "Revenue", value: (betamount - winings) || "N/A" },

    // ⭐ New Wallet Card
    { title: "Wallet Balance", value: admindetails?.wallet ?? "N/A" },
  ];

  return (
    <div className="flex h-screen w-screen bg-gray-100">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">

        {/* Top Navbar */}
        <div className="flex justify-between items-center p-4 py-5 bg-white shadow">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
        </div>

        {/* Stats Cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-white p-6 rounded-2xl shadow hover:shadow-md transition"
            >
              <p className="text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold mt-2">{stat.value}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
