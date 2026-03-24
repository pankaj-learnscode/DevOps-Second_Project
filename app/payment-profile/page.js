'use client'
import React, { useState } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import BottomNavbar from '@/components/BottomNavbar'

export default function PaymentProfilePage() {
  const [paytmNumber, setPaytmNumber] = useState('8909502753')
  const [googlePayNumber, setGooglePayNumber] = useState('')
  const [phonepeNumber, setPhonepeNumber] = useState('')

  const handleSave = () => {
    // Handle save logic here
    console.log('Saving payment profile:', {
      paytm: paytmNumber,
      googlePay: googlePayNumber,
      phonepe: phonepeNumber
    })
  }

  return (
    <div className="min-h-screen bg-[#1D1F48] text-white pb-[100px]">
      {/* Header */}
      <div className="bg-[#2A2D5A] flex items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="p-2">
          <ArrowLeftIcon className="w-6 h-6 text-white" />
        </Link>
        <h1 className="text-lg font-semibold">Payment Profile</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        {/* Paytm Number Section */}
        <div className=" rounded-lg p-4 mb-4 bg-[#3E2D71]">
          <label className="block text-white font-medium md:mb-2 mb-0">Paytm Number</label>
          <input
            type="text"
            value={paytmNumber}
            onChange={(e) => setPaytmNumber(e.target.value)}
            className="w-full bg-transparent text-white placeholder-gray-400 outline-none text-lg"
            placeholder="Enter Paytm number"
          />
        </div>

        {/* Google Pay Number Section */}
        <div className="bg-[#3E2D71] rounded-lg p-4 mb-4">
          <label className="block text-white font-medium md:mb-2 mb-0">Google Pay Number</label>
          <input
            type="text"
            value={googlePayNumber}
            onChange={(e) => setGooglePayNumber(e.target.value)}
            className="w-full bg-transparent text-white placeholder-gray-400 outline-none text-lg"
            placeholder="Enter Google Pay number"
          />
        </div>

        {/* PhonePe Number Section */}
        <div className="bg-[#3E2D71] rounded-lg p-4 mb-6">
          <label className="block text-white font-medium md:mb-2 mb-0">Phonepe Number</label>
          <input
            type="text"
            value={phonepeNumber}
            onChange={(e) => setPhonepeNumber(e.target.value)}
            className="w-full bg-transparent text-white placeholder-gray-400 outline-none text-lg"
            placeholder="Enter PhonePe number"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white font-bold py-4 rounded-4xl hover:from-orange-600 hover:to-pink-600 transition-all mb-6"
        >
          Save
        </button>

        {/* KYC Information */}
        <div className="rounded-lg p-4">
          <p className="text-pink-400 text-sm leading-relaxed">
            For withdrawing the balance from the app, your need to verify your detail for KYC (Know Your Customer). Our agents will verifying the detail.
          </p>
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
} 