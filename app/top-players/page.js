'use client'
import React, { useEffect, useState } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import BottomNavbar from '@/components/BottomNavbar'

export default function TopPlayersPage() {

  const [topplayers , setTopplayers] = useState([]);

  const fetchTopPlayers = async () => {
   const response = await fetch('/api/getUsers');
   const data = await response.json();
   const players = data.data
   setTopplayers(players.sort((a,b)=> b.wallet - a.wallet));
 }

 useEffect(() =>{
    fetchTopPlayers();
 },[])


  return (
    <div className="min-h-screen bg-white text-white pb-[100px]">

      {/* Header */}
      <div className="flex items-center bg-black justify-between px-4 py-3">
        <Link href="/dashboard" className="p-2">
          <ArrowLeftIcon className="w-6 h-6 text-white" />
        </Link>
        <h1 className="text-lg  font-semibold">Top Players</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Player List */}
      <div className="px-4 py-6">
        <div className="space-y-3">
          {topplayers.map((player,index) => (
            <div
              key={index}
              className="bg-black border border-white rounded-lg p-4 flex items-center  justify-between"
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{index+1}.</span>
                </div>
                <span className="text-white font-medium text-lg">{player.phone}</span>
              </div>
              <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-white font-bold md:py-2 px-4 py-1 rounded-xl">
                ₹{player.wallet}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
} 