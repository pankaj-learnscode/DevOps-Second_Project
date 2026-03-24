import React from 'react'

const UpcomingGames = () => {
  const upcomingGames = [
    { id: 'FB', name: 'Faridabad(FB)', time: '03:00 PM', closeTime: '05:45 pm', resultTime: '06:30 PM' },
    { id: 'GB', name: 'Ghaziabad(GB)', time: '04:00 PM', closeTime: '09:20 pm', resultTime: '10:00 pm' },
    { id: 'GK', name: 'Gurugram Kot(GK)', time: '06:00 PM', closeTime: '10:30 pm', resultTime: '11:30 pm' },
    { id: 'GL', name: 'Gali(GL)', time: '06:00 PM', closeTime: '11:20 pm', resultTime: '12:00 am' },
    { id: 'DS', name: 'Disawer(DS)', time: '06:00 PM', closeTime: '02:00 AM', resultTime: '06:00 AM' }
  ]

  return (
    <div className="min-h-screen bg-[#1D1F48] text-white p-4">

      {/* Upcoming Games Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-6">Upcoming Games</h1>
        
        <div className="grid grid-cols-2 gap-4">
          {/* First Row - 2 cards */}
          <div className="bg-[#706988] rounded-lg border border-white p-4 flex flex-col items-center">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-3">
              <span className="text-yellow-400 font-bold text-lg">FB</span>
            </div>
            <h3 className="text-center text-sm mb-2">Faridabad(FB)</h3>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold mb-2 w-full">
              03:00 PM
            </button>
            <p className="text-xs text-center">Close Time: 05:45 pm</p>
            <p className="text-xs text-center">Result Time: 06:30 PM</p>
          </div>

          <div className="bg-[#706988] rounded-lg border border-white p-4 flex flex-col items-center">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-3">
              <span className="text-yellow-400 font-bold text-lg">GB</span>
            </div>
            <h3 className="text-center text-sm mb-2">Ghaziabad(GB)</h3>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold mb-2 w-full">
              04:00 PM
            </button>
            <p className="text-xs text-center">Close Time: 09:20 pm</p>
            <p className="text-xs text-center">Result Time: 10:00 pm</p>
          </div>

          {/* Second Row - 2 cards */}
          <div className="bg-[#706988] rounded-lg border border-white p-4 flex flex-col items-center">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-3">
              <span className="text-yellow-400 font-bold text-lg">GK</span>
            </div>
            <h3 className="text-center text-sm mb-2">Gurugram Kot(GK)</h3>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold mb-2 w-full">
              06:00 PM
            </button>
            <p className="text-xs text-center">Close Time: 10:30 pm</p>
            <p className="text-xs text-center">Result Time: 11:30 pm</p>
          </div>

          <div className="bg-[#706988] rounded-lg border border-white p-4 flex flex-col items-center">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-3">
              <span className="text-yellow-400 font-bold text-lg">GL</span>
            </div>
            <h3 className="text-center text-sm mb-2">Gali(GL)</h3>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold mb-2 w-full">
              06:00 PM
            </button>
            <p className="text-xs text-center">Close Time: 11:20 pm</p>
            <p className="text-xs text-center">Result Time: 12:00 am</p>
          </div>

          {/* Third Row - 1 centered card */}
          <div className="col-span-2 flex justify-center">
            <div className="bg-[#706988] rounded-lg border border-white p-4 flex flex-col items-center w-1/2">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-3">
                <span className="text-yellow-400 font-bold text-lg">DS</span>
              </div>
              <h3 className="text-center text-sm mb-2">Disawer(DS)</h3>
              <button className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold mb-2 w-full">
                06:00 PM
              </button>
              <p className="text-xs text-center">Close Time: 02:00 AM</p>
              <p className="text-xs text-center">Result Time: 06:00 AM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Last Result Section */}
      <div className="mb-20">
        <h2 className="text-xl font-bold mb-4">Last Result</h2>
        
        <div className="bg-[#706988] rounded-lg border border-white p-4 relative overflow-hidden">
          {/* Closed Overlay */}
          <div className="absolute top-0 right-0 bg-gray-800 bg-opacity-80 transform rotate-45 translate-x-8 -translate-y-2 w-20 h-8 flex items-center justify-center">
            <span className="text-white text-xs font-semibold transform -rotate-45">Closed</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center">
                <span className="text-yellow-400 font-bold text-xl">FB</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Faridabad(FB)</h3>
                <p className="text-sm">Last Result Number</p>
              </div>
            </div>
            <div className="bg-white text-black px-6 py-3 rounded-lg font-bold text-2xl">
              26
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpcomingGames