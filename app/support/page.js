'use client'

import React, { useState,useEffect } from 'react'
import { 
  ArrowLeftIcon,
  PhoneIcon,
  EnvelopeIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline'
import { 
  ChatBubbleLeftRightIcon 
} from '@heroicons/react/24/solid'
import Link from 'next/link'
import Image from 'next/image'


const Support = () => {
 
  const [supportData , setSupportData] = useState([]);

  const fetchSupportData = async () =>{
    const response = await fetch('/api/support')
    const data = await response.json()
    setSupportData(data.support);
    console.log(data.support);
  }

  useEffect(() =>{
    fetchSupportData();
  },[]);


  const handleWhatsApp = () => {
    window.open(`https://wa.me/${supportData.whatsapp}`, '_blank')
  }

  const handleCall = () => {
    window.open(`tel:${supportData.phone}`, '_blank')
  }

  const handleEmail = () => {
    window.open(`mailto:${supportData.email}`, '_blank')
  }

  const handleTelegram = () => {
    window.open(`https://t.me/${supportData.telegram}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header */}
      <Link href="/dashboard" className="flex items-center p-5">
          <ArrowLeftIcon className="w-6 h-6 text-black" />
        </Link>
      <div className="flex items-center justify-between px-4 py-4">
        {/* Logo */}
        <div className="flex items-center w-full justify-center">
          <Image src="/sattaymji.png" alt="logo" width={140} height={140} className=' w-25 h-35' />
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-4">
        {/* <h1 className="text-2xl font-bold text-center mb-8">Support</h1> */}
        
        {/* Contact Options */}
        <div className="space-y-8">
          {/* WhatsApp */}
          <button
            onClick={handleWhatsApp}
            className="w-full bg-green-500 rounded-lg p-4 flex items-center justify-between hover:bg-green-600 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <ChatBubbleLeftRightIcon className="w-6 h-6 text-white" />
              <span className="text-white font-medium">{supportData.whatsapp}</span>
            </div>
          </button>

          {/* Phone */}
          <button
            onClick={handleCall}
            className="w-full bg-blue-500 rounded-lg p-4 flex items-center justify-between hover:bg-blue-600 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <PhoneIcon className="w-6 h-6 text-white" />
              <span className="text-white font-medium">{supportData.phone}</span>
            </div>
          </button>

          {/* Email */}
          <button
            onClick={handleEmail}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-4 flex items-center justify-between hover:from-orange-600 hover:to-red-600 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <EnvelopeIcon className="w-6 h-6 text-white" />
              <span className="text-white font-medium">{supportData.email}</span>
            </div>
          </button>

          {/* Telegram */}
          <button
            onClick={handleTelegram}
            className="w-full bg-purple-500 rounded-lg p-4 flex items-center justify-between hover:bg-purple-600 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <PaperAirplaneIcon className="w-6 h-6 text-white" />
              <span className="text-white font-medium">{supportData.telegram}</span>
            </div>
          </button>
        </div>

      </div>

      {/* Bottom Spacing for Navigation */}
      <div className="h-20"></div>
      
      {/* Bottom Navigation */}
      {/* <BottomNavbar /> */}
    </div>
  )
}

export default Support 