// AdminDashboard.jsx
"use client"
import React from "react";
import { FiHome, FiUsers, FiSettings, FiBell, FiLogOut } from "react-icons/fi";
import { useState, useEffect } from "react";

export default function AdminDashboard() {
  
  const [admindetails , setAdmindetails] = useState()
  const [users , setUsers] = useState();
  const [games , setGames] = useState();
  const [bets , setbets] = useState();
  const [betamount , setbetamount] = useState();
  const [winings , setWinings] = useState();
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");

  
  const fetchAdminDetails = async () => {
    const response = await fetch('/api/admin')
    const data = await response.json()
    setAdmindetails(data[0])
    console.log("admin details",data)
  }

  // const fetchUsers = async () =>{
  //   const res = await fetch('/api/getUsers')
  //   const data = await res.json()
  //   setUsers(data.data)
  //   console.log("users",data)
  // }

  // const fetchGames = async () =>{
  //   const res = await fetch('/api/games')
  //   const data = await res.json()
  //   const livegames = data?.games?.filter(game => game.isActive === true)
  //   setGames(livegames)
  //   console.log("games",data)
  // }

  // const fetchBets = async () => {
  //   const res = await fetch('/api/bet')
  //   const data = await res.json()
  //   const totalBetAmount = data?.bets?.reduce((total,bet) => total + bet.betAmount,0)
  //   setbets(data.bets)
  //   setbetamount(totalBetAmount)
  //   console.log("bets",data)
  //   console.log("totalBetAmount",totalBetAmount)
  // }
const [stat, setStat] = useState(null);

const fetchStats = async () => {
  try {
    const res = await fetch("/api/stats");
    const data = await res.json();

    console.log("FULL API RESPONSE:", data);
    console.log("STATS ONLY:", data.stats);

    setStat(data.stats); // ✅ FIXED
  } catch (error) {
    console.error("Error fetching stats:", error);
  }
};

useEffect(() => {
  fetchStats(); // ✅ API TRIGGERED HERE
}, []);


  // const fetchWinings = async () => {
  //   const res = await fetch("/api/bet")
  //   const data = await res.json()
  //   const winings = data?.bets?.filter(won => won.status === 'won')
  //   const totalWinings = winings?.reduce((total,bet) => total + bet.winAmount,0)
  //   setWinings(totalWinings)
  // }

  useEffect(() => {
    fetchAdminDetails();
  }, [])

  // useEffect(() => {
  //   fetchUsers();
  // }, [])
  
  // useEffect(() => {
  //   fetchGames();
  // }, [])
  
  // useEffect(() => {
  //   fetchBets();
  // }, [])
  
  // useEffect(() => {
  //   fetchWinings();
  // }, [])
  
  const stats = [
    { title: "Total Users", value: stat?.totalUsers || "N/A" },
    { title: "Total Bets", value: stat?.totalBets || "N/A" },
    { title: "Live Game Status", value: stat?.liveGames || "N/A" },
    { title: "Total Bet Amount", value: stat?.totalBetAmount || "N/A" },
    { title: "Total Winings", value: stat?.totalWinnings || "N/A" },
    { title: "Revenue", value: stat?.revenue || "N/A" },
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

        {/* Example Table */}
        <div className="p-6">
          <div className="bg-white shadow rounded-2xl overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Password
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr className="hover:bg-gray-100 transition">
                  <td className="px-6 py-4 whitespace-nowrap">{admindetails?.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{admindetails?.password}</td>
                  <td className="px-6 py-4 whitespace-nowrap">Admin</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                  {new Date(admindetails?.createdAt).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Username & Password Change Form */}
<div className="p-6">
  <div className="bg-white shadow rounded-2xl p-6">
    <h2 className="text-xl font-semibold mb-4">Update Admin Credentials</h2>
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const res = await fetch("/api/admin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "update", username: newUsername, password: newPassword }),
          });
          const data = await res.json();
          if (res.ok) {
            alert("Admin details updated successfully!");
            setAdmindetails(data.updatedAdmin); // refresh state
          } else {
            alert(data.message || "Error updating admin details");
          }
        } catch (err) {
          console.error(err);
          alert("Something went wrong");
        }
      }}
    >
      <div className="mb-4">
        <label className="block text-gray-700">New Username</label>
        <input
          type="text"
          value={newUsername}
          onChange={(e) => setNewUsername(e.target.value)}
          className="mt-1 block w-full p-2 border rounded-lg"
          placeholder="Enter new username"
          required
        />
      </div>
      <div className="mb-4">
        <label className="block text-gray-700">New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1 block w-full p-2 border rounded-lg"
          placeholder="Enter new password"
          required
        />
      </div>
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        Update
      </button>
    </form>
  </div>
</div>


      </div>
    </div>
  );
}
