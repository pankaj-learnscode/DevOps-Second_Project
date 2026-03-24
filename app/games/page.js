'use client'
import React, { useEffect, useState } from 'react'
import { ArrowLeftIcon, MagnifyingGlassIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import BottomNavbar from '@/components/BottomNavbar'
import Image from 'next/image'

export default function GamesPage() {
 
  const [myGames , setMyGames] = useState([])
  const [filterDate, setFilterDate] = useState("")
  const [filteredGames, setFilteredGames] = useState([])

  const fetchMyGames = async () =>{
    const mynumber =  localStorage.getItem('phone')
    const res = await fetch(`/api/bet?phone=${mynumber}`)
    const data = await res.json();
    setMyGames(data.bets);
    setFilteredGames(data.bets); // Initialize filtered games with all games
    console.log(data.bets);
  }

  useEffect(()=>{
    fetchMyGames();
  },[])

  const handleSearch = () => {
    if (!filterDate) {
      setFilteredGames(myGames);
      return;
    }

    const filtered = myGames.filter((game) => {
      const gameDate = new Date(game.createdAt);
      const gameYearMonth = `${gameDate.getFullYear()}-${String(
        gameDate.getMonth() + 1
      ).padStart(2, "0")}`;
      return gameYearMonth === filterDate;
    });

    setFilteredGames(filtered);
  };



  return (
    <div className="min-h-screen bg-white text-black">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white bg-black relative">
        {/* Golden glow effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-white to-transparent rounded-b-3xl -z-10"></div>
        <Link href="/dashboard" className="p-2 hover:bg-amber-700/30 rounded-lg transition-colors duration-200">
          <ArrowLeftIcon className="w-6 h-6 text-white transition-colors" />
        </Link>
        <h1 className="text-lg font-semibold text-white">My Play Games</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Game Filter Section */}
      <div className="px-4 py-4">
        <div className="flex items-center space-x-3 mb-4">
          <Image src="/sattaymji.png" alt="logo" width={140} height={140} className='w-15 h-15' />
          <span className="text-lg font-medium text-black">Game Filter</span>
          {/* Golden accent line */}
          <div className="flex-1 h-px bg-gradient-to-r from-amber-400 to-transparent ml-4"></div>
        </div>
        
        <div className="flex items-center space-x-3 mb-3">
          <div className="flex-1 px-4 py-2 bg-white border border-black rounded-xl flex items-center space-x-2">
            <MagnifyingGlassIcon className="w-4 h-4 text-black" />
            <input
              type="month"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-black text-sm outline-none bg-transparent w-full"
              placeholder="Select Month"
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
       <div className="px-4 pb-20">
         <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden h-[calc(100vh-290px)] flex flex-col">
           {/* Table Header */}
           <div className="bg-gradient-to-r from-amber-400 to-yellow-400 px-4 py-3 flex-shrink-0">
             <h3 className="text-lg font-semibold text-amber-900">Game Results History</h3>
           </div>
           
            {/* Table */}
            <div className="flex-1 mb-10 overflow-y-auto overflow-x-auto">
             <table className="w-full">
               <thead className="bg-gray-50">
                 <tr>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Date
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Game
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Type
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Time slot
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Number
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Amount
                   </th>
                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                     Result
                   </th>
                 </tr>
               </thead>

               <tbody className="bg-white divide-y divide-gray-200">

                  {filteredGames.map((games)=>{
                    return (
                 <tr key={games._id} className={`transition-colors duration-150 ${games.gameName === "Shubhlakshami" ? 'bg-[#A120E6]': games.gameName === "RAJ SHREE" ? 'bg-[#E71FAB]' : games.gameName === "Golden" ? 'bg-[#1F56E6]': 'bg-gray-200'}`}>
                   <td className="px-4 py-3 text-sm text-white text-center">
                     <div className="flex flex-col">
                       <span className="font-medium">{new Date (games.createdAt).toLocaleDateString()}</span>
                     </div>
                   </td>
                   <td className='px-4 py-3 text-sm text-white font-medium text-center'>
                     {games.gameName}
                   </td>
                   <td className="px-4 py-3 text-sm text-white text-center">
                     <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                       {games.betType}
                     </span>
                   </td>
                   <td className="px-4 py-3 text-sm text-white text-center">
                     <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                     {new Date(`1970-01-01T${games.roundStartTime}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                     </span>
                   </td>
                   <td className="px-4 py-3 text-sm text-white font-bold text-center">
                     {games.betnumber}
                   </td>
                   <td className="px-4 py-3 text-sm text-white text-center">
                     <span className="font-medium text-white">₹{games.status === 'won' ? games.winAmount : games.betAmount}</span>
                   </td>
                   <td className="px-4 py-3 text-sm text-center">
                     <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${games.status === 'won' ? "bg-green-100 text-green-800" : games.status === 'lost' ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800" }`}>
                       {games.status === 'won' ? 'WIN' : games.status === 'lost' ? 'LOST' : 'PENDING'}
                     </span>
                   </td>
                 </tr>
                 )
                 })}

               </tbody>
             </table>
           </div>
           
         </div>
       </div>

      <BottomNavbar />
    </div>
  )
} 