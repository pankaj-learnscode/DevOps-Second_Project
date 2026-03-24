"use client"
import React, { useState } from 'react'

const GameListPage = () => {
  const [entriesPerPage, setEntriesPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Sample games data
  const gamesData = [
    {
      id: 1,
      gameName: 'Disawar',
      singlePattiRate: '90.00',
      harupRate: '9.00',
      openingTime: '06:00 AM',
      closingTime: '11:59 PM',
      createdAt: '10 May 2025, 06:19 PM'
    },
    {
      id: 2,
      gameName: 'gali',
      singlePattiRate: '90.00',
      harupRate: '9.00',
      openingTime: '06:00 AM',
      closingTime: '10:00 PM',
      createdAt: '12 Jun 2025, 01:58 PM'
    },
    {
      id: 3,
      gameName: 'faridabad',
      singlePattiRate: '90.00',
      harupRate: '9.00',
      openingTime: '06:00 AM',
      closingTime: '05:30 PM',
      createdAt: '15 Jun 2025, 03:45 PM'
    },
    {
      id: 4,
      gameName: 'gaziabad',
      singlePattiRate: '90.00',
      harupRate: '9.00',
      openingTime: '06:00 AM',
      closingTime: '07:30 PM',
      createdAt: '18 Jun 2025, 09:12 AM'
    },
    {
      id: 5,
      gameName: 'gaziabad_din',
      singlePattiRate: '90.00',
      harupRate: '9.00',
      openingTime: '06:00 AM',
      closingTime: '04:10 PM',
      createdAt: '20 Jun 2025, 11:30 AM'
    }
  ]

  const filteredData = gamesData.filter(game =>
    game.gameName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEdit = (id) => {
    console.log('Edit game:', id)
    // Add edit functionality here
  }

  const handleDelete = (id) => {
    console.log('Delete game:', id)
    // Add delete functionality here
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 w-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center">
          <div className="w-0 h-0 border-l-8 border-l-blue-600 border-t-4 border-t-transparent border-b-4 border-b-transparent mr-3"></div>
          <h1 className="text-2xl font-bold text-blue-600">Matka Games List</h1>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Controls Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          {/* Show Entries */}
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <label className="text-sm text-gray-600">Show</label>
            <select
              value={entriesPerPage}
              onChange={(e) => setEntriesPerPage(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-sm text-gray-600">entries</span>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Search:</label>
            <input
              type="text"
              placeholder=""
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
            />
          </div>
        </div>

        {/* Games Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-800 text-white">
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    S.No.
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    Game Name
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    SinglePatti Rate
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    Harup Rate
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    Opening Time
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    Closing Time
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">
                  <div className="flex items-center gap-1">
                    Created At
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium border border-blue-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((game, index) => (
                <tr key={game.id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-gray-100`}>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.gameName}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.singlePattiRate}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.harupRate}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.openingTime}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.closingTime}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{game.createdAt}</td>
                  <td className="px-4 py-3 border border-gray-200">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(game.id)}
                        className="w-8 h-8 bg-green-500 hover:bg-green-600 text-white rounded flex items-center justify-center transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(game.id)}
                        className="w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded flex items-center justify-center transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-6">
          <div className="text-sm text-gray-600 mb-4 md:mb-0">
            Showing 1 to {filteredData.length} of {filteredData.length} entries
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm font-medium">
              1
            </button>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= Math.ceil(filteredData.length / entriesPerPage)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GameListPage