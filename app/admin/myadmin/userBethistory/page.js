"use client"
import React, { useEffect, useState } from 'react'

const UserBetHistoryPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [entriesPerPage, setEntriesPerPage] = useState(10)
  const [bethistory , setBethistory] = useState([])
  const [searchPhone , setSearchPhone] = useState('');
  const [searchGame , setSearchGame] = useState('');
  const [searchRound , setSearchRound] = useState('');
  const [searchDate, setSearchDate] = useState('')

  const fetchBethistory = async () =>{
    try {
      const response = await fetch('/api/bet')
      const data = await response.json();
      setBethistory(data.bets || []); // Access the bets array from the response
      console.log(data);
    } catch (error) {
      console.error('Error fetching bet history:', error);
      setBethistory([]); // Set empty array on error
    }
  }

  useEffect(() =>{
    fetchBethistory();
  }, [])

  return (
    <div className="min-h-screen w-[85%] bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-md">
          <span className="text-xl font-bold mr-2">₹</span>
          <span className="text-lg font-semibold">Sattaji99 Bet History</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-md p-6 ">
        {/* Card Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">All Bets</h2>
          
          <div className="flex flex-col sm:flex-row gap-4">

            <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Search by User Phone"
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="pl-3 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />

            <input
              type="text"
              placeholder="Search by Game Name"
              value={searchGame}
              onChange={(e) => setSearchGame(e.target.value)}
              className="pl-3 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />
            
            <input
             type="text"
             placeholder="Search by Round"
             value={searchRound}
             onChange={(e) => setSearchRound(e.target.value)}
             className="pl-3 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />

            <input
             type="date"
             placeholder="Search by Date"
             value={searchDate}
             onChange={(e) => setSearchDate(e.target.value)}
             className="pl-3 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />

           </div>


            {/* Search Bar */}
            {/* <div className="relative">
              <input
                type="text"
                placeholder="Search by User ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div> */}

          </div>
        </div>

        {/* Bet History Table */}
        <div className="max-h-[600px] overflow-x-auto">
          <table className=" border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Sr.No</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">User Phone</th>
                {/* <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">User Email</th> */}
                {/* <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Game ID</th> */}
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Game Name</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Bet Number</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Bet Amount</th>
                {/* <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Round ID</th> */}
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Round Start Time</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Round End Time</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Bet Type</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Result</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Win Amount</th>
                <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Created</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(bethistory) && 
                    bethistory
                      .filter(bet => bet.userPhone && bet.userPhone.toLowerCase().includes(searchPhone.toLowerCase()))
                      .filter(bet => bet.gameName && bet.gameName.toLowerCase().includes(searchGame.toLowerCase()))
                      .filter(bet => bet.roundId && bet.roundId.toLowerCase().includes(searchRound.toLowerCase()))
                      .filter((bet) => {
                        if (!searchDate) return true
                        const betDate = new Date(bet.createdAt).toISOString().split("T")[0]
                        return betDate === searchDate
                      })
                      .map((bet, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{index + 1}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.userPhone}</td>
                  {/* <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.userEmail}</td> */}
                  {/* <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.gameId}</td> */}
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.gameName}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.betnumber}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.betAmount}</td>
                  {/* <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.roundId}</td> */}
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{new Date(`1970-01-01T${bet.roundStartTime}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{new Date(`1970-01-01T${bet.roundEndTime}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.betType}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.status}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.winAmount}</td>
                  <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{new Date(bet.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  )
}

export default UserBetHistoryPage