import React from 'react'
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
    ShieldCheckIcon
  } from '@heroicons/react/24/outline'
import Link from 'next/link'
import Image from 'next/image'

const BottomNavbar = () => {
  return (
          <div>
        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-amber-900 via-yellow-900 to-amber-800 border-t border-amber-400 shadow-lg backdrop-blur-sm">
          {/* Golden glow effect */}
          <div className="absolute inset-0 bg-gradient-to-t from-amber-500/20 to-transparent rounded-t-3xl"></div>
          <div className="flex justify-around py-3 relative z-10">
          <Link href="/dashboard" className="flex flex-col items-center space-y-1 hover:scale-105 transition-transform duration-200">
            <HomeIcon className="w-6 h-6 text-amber-200 hover:text-amber-100 transition-colors" />
            <span className="text-xs text-amber-200 hover:text-amber-100 transition-colors">Home</span>
          </Link>
          
          <Link href="/games" className="flex flex-col items-center space-y-1 hover:scale-105 transition-transform duration-200">
            <ClockIcon className="w-6 h-6 text-amber-200 hover:text-amber-100 transition-colors" />
            <span className="text-xs text-amber-200 hover:text-amber-100 transition-colors">Game Play</span>
          </Link>
          
          <Link href="/games/result-chart" className="flex flex-col items-center space-y-1 hover:scale-110 transition-transform duration-200">
            <div className="w-20 h-8 rounded-lg flex items-center justify-center p-1 shadow-lg ">
              <Image src="/sattaymji.png" alt="logo" width={140} height={140} className='w-25 h-25' />
            </div>
          </Link>
          
          <Link href="/wallet" className="flex flex-col items-center space-y-1 hover:scale-105 transition-transform duration-200">
            <WalletIcon className="w-6 h-6 text-amber-200 hover:text-amber-100 transition-colors" />
            <span className="text-xs text-amber-200 hover:text-amber-100 transition-colors">Wallet</span>
          </Link>
          
          <Link href="/profile" className="flex flex-col items-center space-y-1 hover:scale-105 transition-transform duration-200">
            <UserIcon className="w-6 h-6 text-amber-200 hover:text-amber-100 transition-colors" />
            <span className="text-xs text-amber-200 hover:text-amber-100 transition-colors">Profile</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default BottomNavbar