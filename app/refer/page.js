'use client';

import { useState } from 'react';
import { ChevronLeftIcon, DocumentDuplicateIcon, ShareIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';

export default function ReferPage() {
  const [referralCode] = useState('sr34s2b0sb');
  const [totalEarnings] = useState(0);
  const [usedBy] = useState(0);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    // You can add a toast notification here
    alert('Referral code copied to clipboard!');
  };

  const handleWhatsAppShare = () => {
    const message = `Join sattaji 99 and use my referral code: ${referralCode}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleGeneralShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join sattaji 99',
        text: `Use my referral code: ${referralCode}`,
        url: 'https://sattaji99.com'
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      const message = `Join sattaji 99 and use my referral code: ${referralCode}`;
      navigator.clipboard.writeText(message);
      alert('Referral message copied to clipboard!');
    }
  };

  const handleTransferToWallet = () => {
    // Handle transfer to wallet functionality
    alert('Transfer to wallet functionality will be implemented here');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 bg-black">
        <button 
          onClick={() => window.history.back()}
          className="p-2 rounded-full bg-black transition-colors"
        >
          <ChevronLeftIcon className="w-6 h-6 text-white" />
        </button>
        
        <div className="flex-1"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="px-4 pb-20 mt-5">
        {/* Total Referral Earning Card */}
        <div className="mb-6">
          <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500  rounded-2xl p-6 relative overflow-hidden">
            {/* Coin Stack Icon */}
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <div className="relative">
                {/* Stack of 5 coins */}
                <div className="space-y-1">
                <Image src="/coins.png" alt="coin" width={32} height={32} className='w-20 h-20' />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className=" w-full">
              <div className="text-white text-sm font-medium mb-1 text-right">
                Total Referral Earning
              </div>
              <div className="text-white text-3xl font-bold mb-4 text-center md:text-right pl-30 md:pl-0">
                ₹{totalEarnings.toLocaleString()}
              </div>
              
              {/* Transfer to Wallet Button */}
              <div className='text-right'>
              <button
                onClick={handleTransferToWallet}
                className="bg-gradient-to-r from-[#00EB07] to-[#009805] hover:bg-green-600 text-white px-4 py-2 rounded-4xl text-sm font-medium transition-colors"
                >
                Transfer to Wallet
              </button>
            </div>
            </div>
          </div>
        </div>

        {/* Referral Code Section */}
        <div className="mb-6">
          <div className="border-2 border-dashed border-black rounded-xl p-4">
            
            <div className="flex items-center justify-between">
              <div className=" flex flex-row text-black text-xl font-bold font-mono w-full">
                <div className='w-full'>
                <div className="flex items-center justify-between mb-1">
              <div className="text-black text-xs">Your Referral Code</div>
            </div>
                {referralCode}
                </div>
                <div className='flex items-center justify-center'>
                <button
                onClick={handleCopyCode}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <DocumentDuplicateIcon className="w-10 h-10 text-yellow-400" />
              </button>
                </div>

              </div>
              
              <div className="flex items-center">
                <div className="w-px h-8 bg-black mx-4"></div>
                <div className="text-right">
                  <div className="text-black text-xs text-center">Used by</div>
                  <div className="text-black text-xl font-bold text-center">{usedBy}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Share Options */}
        <div className="mb-6">
          <div className="flex items-center justify-center mb-3 ">
            <div className="text-white text-sm ">Share your referral code via:</div>
          </div>
          
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleWhatsAppShare}
              className="bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              What'sApp
            </button>
            
            <button
              onClick={handleGeneralShare}
              className="bg-black hover:bg-gray-100 text-black py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <ShareIcon className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Commission Point Information */}
        <div className="mb-6">
          <div className="text-black text-xl text-left">
            Commission Point can be withdrawable
          </div>
        </div>

        {/* Information Cards */}
        <div className="space-y-4">
          {/* Invite your Friends Card */}
          <div className="bg-black rounded-xl p-4 border-1 border-white">
            <div className="text-white text-sm font-light italic mb-2">
              Invite your Friends
            </div>
            <div className="text-white/80 text-sm">
              Reffered person will win 3% assured commission on every bet placed
            </div>
          </div>

          {/* LifeTime Earning Card */}
          <div className="bg-black rounded-xl p-4 border-1 border-white">
            <div className="text-white text-sm font-light italic mb-2">
              LifeTime Earning
            </div>
            <div className="text-white/80 text-sm">
              At the time of withdrawn 1% will be deducted as platform fees upto 10000/- and 3% will be deducted as platform fees above 10000/-
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {/* <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10">
          <h3 className="text-white text-sm font-medium mb-2 text-center">
            How it works
          </h3>
          <div className="text-white/70 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-green-400 font-bold">1.</span>
              <span>Share your referral code with friends</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-400 font-bold">2.</span>
              <span>They sign up using your code</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-400 font-bold">3.</span>
              <span>Earn 3% commission on every bet they place</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-400 font-bold">4.</span>
              <span>Transfer earnings to your wallet anytime</span>
            </div>
          </div>
        </div> */}

      </div>
    </div>
  );
} 