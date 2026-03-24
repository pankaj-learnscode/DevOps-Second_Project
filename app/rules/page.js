'use client';

import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useState,useEffect } from 'react';

export default function GameRules() {

  const [gameRulesData , setGameRulesData] = useState([])
  
  const fetchGameRulesData = async () =>{
    const response = await fetch('/api/support')
    const data = await response.json();
    setGameRulesData(data.gameRules);
    console.log(data.gameRulesData);
  }

  useEffect(()=>{
    fetchGameRulesData();
  },[])


  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 bg-transparent">
        <button 
          onClick={() => window.history.back()}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ChevronLeftIcon className="w-6 h-6 text-black" />
        </button>
        
        <div className="flex-1"></div> {/* Spacer for centering */}
      </div>


      {/* Main Content */}
      <div className="px-4 pb-20">
        {/* sattaji Rules Section */}
        <div className="mb-8">
          <h1 className="text-black text-2xl font-bold text-center mb-6">
            sattaji Rules
          </h1>
           
              <div className="space-y-3 text-black text-sm leading-relaxed">
                <div className="flex items-start gap-3">
                  <span className="font-bold">{gameRulesData.rules}</span>
                </div>
             </div>
          
        </div>

        {/* About Us Section */}
        <div className="mb-8">
          <h2 className="text-black text-2xl font-bold text-center mb-6">
            About Us
          </h2>
          
          <div className="space-y-3 text-black text-sm leading-relaxed">
            <div className="flex items-start gap-3">
              <span className="font-bold">{gameRulesData.aboutus}</span>
            </div>
            
          </div>
        </div>

{/* 
        <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/10">
          <h3 className="text-black text-lg font-semibold mb-3 text-center">
            Important Notes
          </h3>
          <div className="text-black text-xs space-y-2">
            <p>• All transactions are processed securely through our platform</p>
            <p>• Customer support is available 24/7 for any queries</p>
            <p>• Please ensure you have read and understood all rules before participating</p>
            <p>• Rules are subject to change with prior notice</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10">
          <h3 className="text-black text-lg font-semibold mb-3 text-center">
            Contact Support
          </h3>
          <div className="text-black text-xs text-center space-y-1">
            <p>For any questions about these rules</p>
            <p>Email: support@sattaji99.com</p>
            <p>Website: www.sattaji99.com</p>
          </div>
        </div> */}

      </div>
    </div>
  );
} 