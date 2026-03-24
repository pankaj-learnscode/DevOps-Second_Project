'use client'

import Image from 'next/image'
import React from 'react'
import Link from 'next/link'
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline'
import BottomNavbar from '@/components/BottomNavbar'
import { useState, useEffect } from 'react';

export default function WalletPage() {

  const [walletBalance, setWalletBalance] = useState(0);

  const fetchWalletBalance = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user")); // parse string to object
      if (!user?.phone) {
        console.log("No user phone found in localStorage");
        return;
      }
  
      const response = await fetch(`/api/userCreation?phone=${user.phone}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Wallet data received:", data);
  
      // Check if wallet property exists in the response
      if (data.wallet !== undefined) {
        setWalletBalance(data.wallet);
      } else {
        console.log("No wallet data in response:", data);
        setWalletBalance(0);
      }
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      setWalletBalance(0);
    }
  };
  
  useEffect(() => {
    fetchWalletBalance();
  }, []); // run only once on mount
  


  return (
    <div className="min-h-screen bg-white text-white px-5">
      {/* Top Navigation */}
      <div className="px-4 py-3">
        <Link href="/dashboard" className="text-white">
          <ArrowLeftIcon className="w-6 h-6 text-black" />
        </Link>
      </div>

      {/* Wallet Section */}
      <div className="px-4 mb-6">
        <div className="relative bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 justify-center items-center rounded-2xl p-6 overflow-hidden">
          
          {/* Wallet Content */}
          <div className="relative z-10 text-center">
            <h1 className="text-2xl font-bold text-white mb-2">My Wallet</h1>
            <div className="text-4xl font-bold text-white mb-6">₹{walletBalance}</div>
            
            {/* Action Buttons */}
            {/* <div className="flex space-x-3 justify-end">
              <Link href="/recharge" className=" bg-green-500 hover:bg-green-600 text-white font-semibold md:py-3 md:px-4 py-1 px-2 text-xs rounded-xl flex items-center justify-center space-x-2 transition-colors">
                <PlusIcon className="w-4 h-4 md:w-5 md:h-5" />
                <span>Add Money</span>
              </Link>
              <Link href="/withdraw" className=" bg-red-500 hover:bg-red-600 text-white font-semibold  md:py-3 md:px-4 py-1 px-2 text-xs rounded-xl flex items-center justify-center space-x-2 transition-colors">
                <MinusIcon className="w-5 h-5" />
                <span>Withdraw</span>
              </Link>
            </div> */}
            
          </div>
          
        </div>
      </div>

      {/* Links Section */}
      <div className="px-4 mb-6">
        <div className="space-y-3 flex flex-col items-center justify-center">
          {/* <button className="w-full flex items-center justify-center text-black transition-colors">
            <span className="text-lg">View Transaction History</span>
          </button> */}
          <button className="w-full flex items-center justify-center text-black transition-colors">
            <span className="text-lg">Notification From Admin</span>
          </button>
        </div>
      </div>

      {/* Game Banner */}
      <div className="px-4 md:mb-20 w-full h-auto p-4 bg-white flex flex-col items-center justify-center rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 ">
        <div className="flex flex-col ">
          {/* <Image src="/sattaji.png" alt="Game Banner" width={1000} height={1000} /> */}
          <div className='flex flex-col  text-white mt-4'>
            <p className="text-lg">New Contact No. 7048925388</p>
            <p className="text-lg">Plz contact on this no.</p>
          </div>
        </div>
      </div>
      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
} 