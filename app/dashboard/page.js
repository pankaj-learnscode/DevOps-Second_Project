"use client";

import React from "react";
import {
  WifiIcon,
  SignalIcon,
  ClockIcon,
  ChartBarIcon,
  DocumentTextIcon,
  UserGroupIcon,
  QuestionMarkCircleIcon,
  HomeIcon,
  UserIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";
import UpcomingGames from "@/components/UpcomingGames";
import BottomNavbar from "@/components/BottomNavbar";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';

const DashboardPage = () => {
  const [user, setUser] = useState("");
  const [liveGames, setLiveGames] = useState([]);
  const [gameResults, setGameResults] = useState({});

  const router = useRouter();

  const fetchUser = async () => {
    const user = localStorage.getItem("phone");
    const response = await fetch("/api/getUsers?phone=" + user);
    const data = await response.json();
    setUser(data.data[0]);
    console.log(data);
  };

  const fetchLiveGames = async () => {
    const response = await fetch("/api/games");
    const data = await response.json();
    setLiveGames(data.games);
    console.log(data.games);
  };

  const fetchGameResults = async () => {
    if (liveGames.length === 0) return;
    
    const results = {};
    for (const game of liveGames) {
      try {
        const response = await fetch(`/api/results?gameName=${game.name}&date=${new Date().toISOString().split('T')[0]}`);
        const data = await response.json();
        if (data.success && data.results && data.results.length > 0) {
          results[game.name] = data.results[0].result;
        } else {
          results[game.name] = "N/A";
        }
      } catch (error) {
        console.error(`Error fetching result for ${game.name}:`, error);
        results[game.name] = "N/A";
      }
    }
    setGameResults(results);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    fetchLiveGames();
    console.log("all the live games", liveGames);
  }, []);

  useEffect(() => {
    if (liveGames.length > 0) {
      fetchGameResults();
    }
  }, [liveGames]);

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header with Logo and Wallet Balance */}
      <div className="flex justify-between items-center px-4 py-2">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
            <Image src="/sattaymji.png" alt="logo" width={40} height={40} />
          </div>
          <span className="text-black font-bold text-lg">SattaJi99</span>
        </div>

        {/* Wallet Balance */}
        <Link
          href="/wallet"
          className="bg-gradient-to-t from-amber-400 via-yellow-400 to-amber-500 px-4 py-2 rounded-lg flex items-center space-x-2 shadow-lg hover:from-amber-500 hover:via-yellow-500 hover:to-amber-600 transition-all duration-300"
        >
          <span className="font-bold text-amber-900">₹{user.wallet}</span>
          <WalletIcon className="w-5 h-5 text-amber-900" />
        </Link>
      </div>

      {/* Header/Greeting */}
      <div className="px-4 py-6">
        <div className="flex items-center space-x-3">
          <div>
            <h1 className="text-2xl font-bold text-black">
              Hello, {user.phone}!
            </h1>
            {/* Golden accent line */}
            <div className="w-16 h-1 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full mt-2"></div>
          </div>
        </div>
      </div>

      {/* Live Result Card */}
      <div className="p-4 grid grid-cols-3 md:gap-4 gap-2">
        {liveGames.map((game,index)=>{
          
           const timeString = game.roundSettings[game.roundSettings.length - 1].endTime;
           const [hours, minutes] = timeString.split(":").map(Number);
           const now = new Date();
           const end = new Date();
           end.setHours(hours, minutes, 0, 0);
           let gamestate ;
           if(now <= end){
            gamestate = true
           }

          return (
        <div key={index} className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 border border-amber-300 shadow-lg shadow-amber-500/50 rounded-xl p-2 hover:from-amber-500 hover:via-yellow-500 hover:to-amber-600 transition-all duration-300">
          <div className="flex items-center justify-center space-x-2">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-amber-900">{game.name.slice(0,1)}A</h3>
              <p className="text-2xl font-bold text-amber-900">
                {gameResults[game.name] || "Closed"}
              </p>
            </div>
          </div>
        </div>
      )
      })}

      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-6">
        <h2 className="text-xl font-bold mb-4 text-black">Quick Actions</h2>
        <div className="grid grid-cols-3 md:gap-3 gap-2">
          <Link
            href="/games/result-chart"
            className="bg-black border border-amber-300 rounded-xl p-4 flex flex-col items-center hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <Image src="/sattaymji.png" alt="logo" width={30} height={30} />
            <span className="text-sm text-amber-100">Chart</span>
          </Link>

          <Link
            href="/profile"
            className="bg-black border border-amber-300 rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2 hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <UserIcon className="w-8 h-8 text-amber-200" />
            <span className="text-sm text-amber-100">Profile</span>
          </Link>

          {/* <Link href="/payment-profile" className="bg-[#706988] border border-white  rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="bg-[#706988] border border-white  font-bold text-xs">UPI</span>
            </div>
            <span className="text-sm">UPI</span>
          </Link> */}

          {/* <Link href="/Kyc/bank" className="bg-[#706988] border border-white  rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="bg-[#706988] border border-white  font-bold text-xs">UPI</span>
            </div>
            <span className="text-sm">Bank</span>
          </Link> */}

          <Link
            href="/transaction"
            className="bg-black border border-amber-300 rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2 hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <DocumentTextIcon className="w-8 h-8 text-amber-200" />
            <span className="text-sm text-center text-amber-100">Transaction History</span>
          </Link>

          <Link
            href="/games"
            className="bg-black border border-amber-300 rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2 hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <ClockIcon className="w-8 h-8 text-amber-200" />
            <span className="text-sm text-amber-100">Bet History</span>
          </Link>

          <Link
            href="/rules"
            className="bg-black border border-amber-300 rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2 hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center">
              <span className="bg-amber-800 text-amber-200 font-bold text-xs">
                =×
              </span>
            </div>
            <span className="text-sm text-amber-100">Rules</span>
          </Link>

          <Link
            href="/support"
            className="bg-black border border-amber-300 rounded-lg md:p-4 p-2 pt-4 flex flex-col items-center space-y-2 hover:bg-amber-700/60 transition-all duration-300 hover:border-amber-200"
          >
            <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center">
              <span className="bg-amber-800 text-amber-200 font-bold text-xs">
                =×
              </span>
            </div>
            <span className="text-sm text-amber-100">Support</span>
          </Link>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="px-4 mb-6">
        <div className="text-center">
          <p className="text-lg text-black">म का खेल न खेलें। 👍</p>
        </div>
      </div>

      {/* Live Games */}
      <div>
        <div className="flex items-center space-x-2 ml-4 mb-4">
          <h2 className="text-xl font-bold text-black">Live Games</h2>
          <div className="w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>
        </div>

        <div className="px-4 pb-20">
          {liveGames.map((game, index) => {
            return (
              <div
                className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-xl p-4 mb-4 shadow-lg hover:from-amber-500 hover:via-yellow-500 hover:to-amber-600 transition-all duration-300"
                key={index}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-amber-900 rounded-full border-2 border-amber-200 flex items-center text-center p-2 justify-center">
                      <span className="text-amber-100 font-bold text-3xl">
                        {game.name.slice(0,1)}A
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-amber-900">
                        {game.name}
                      </h3>
                      <p className="text-xs text-amber-800">
  Open Time: {new Date(`1970-01-01T${game.roundSettings[0].startTime}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
</p>

<p className="text-xs text-amber-800">
  Close Time: {new Date(`1970-01-01T${game.roundSettings[game.roundSettings.length - 1].endTime}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
</p>

                    </div>
                  </div>
                  <button
                    className={`bg-black text-amber-100 px-6 py-2 rounded-lg font-semibold hover:bg-amber-800 transition-colors border border-amber-200 ${(() => {
                      const timeString = game.roundSettings[game.roundSettings.length - 1].endTime;
                      const [hours, minutes] = timeString.split(":").map(Number);
                      const now = new Date();
                      const end = new Date();
                      end.setHours(hours, minutes, 0, 0);
                      return end < now ? 'opacity-50 cursor-not-allowed' : '';
                    })()}`}
                    disabled={(() => {
                      const timeString = game.roundSettings[game.roundSettings.length - 1].endTime;
                      const [hours, minutes] = timeString.split(":").map(Number);
                      const now = new Date();
                      const end = new Date();
                      end.setHours(hours, minutes, 0, 0);
                      return end < now;
                    })()}
                    onClick={() => {
                      const timeString = game.roundSettings[game.roundSettings.length - 1].endTime;
                      const [hours, minutes] = timeString.split(":").map(Number);
                      const now = new Date();
                      const end = new Date();
                      end.setHours(hours, minutes, 0, 0);
                      if (end >= now) router.push(`/haruf/${game._id}`);
                    }}
                  >
                    Play
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* <UpcomingGames /> */}
        <BottomNavbar />
      </div>
    </div>
  );
};

export default DashboardPage;
