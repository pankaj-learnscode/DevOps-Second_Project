"use client"
import React, { useState, useEffect } from 'react'

const GameRulesPage = () => {
  const [gameRulesData, setGameRulesData] = useState({
    rules: '',
    aboutus: '',
  })

  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Fetch existing game rules data
  useEffect(() => {
    fetchGameRulesData()
  }, [])

  const fetchGameRulesData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/support')
      if (response.ok) {
        const data = await response.json()
        setGameRulesData(data.gameRules || {
          rules: '',
          aboutus: '',
        })
      }
    } catch (error) {
      console.error('Error fetching game rules data:', error)
      setMessage('Error loading game rules data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setGameRulesData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameRulesData),
      })

      if (response.ok) {
        setMessage('Game rules updated successfully!')
        // Refresh data
        await fetchGameRulesData()
      } else {
        setMessage('Failed to update game rules')
      }
    } catch (error) {
      console.error('Error updating game rules data:', error)
      setMessage('Error updating game rules')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setGameRulesData({
      rules: '',
      aboutus: '',
    })
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-white text-black p-6 w-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-md">
          <span className="text-xl font-bold mr-2">📋</span>
          <span className="text-lg font-semibold">Game Rules Management</span>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-lg shadow-md p-6 w-full">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-black mb-2">Game Rules & Information Form</h2>
          <p className="text-black">Manage your game rules, about us, and other important information</p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-md ${
            message.includes('successfully') 
              ? 'bg-green-100 border border-green-400 text-green-700' 
              : 'bg-red-100 border border-red-400 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Game Rules */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Game Rules * <span className="text-red-500">📖</span>
            </label>
            <textarea
              name="rules"
              value={gameRulesData.rules}
              onChange={handleInputChange}
              rows="8"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter detailed game rules and instructions for players..."
              required
            />
            <p className="text-sm text-gray-500 mt-1">Comprehensive game rules and how-to-play instructions</p>
          </div>

          {/* About Us */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              About Us * <span className="text-blue-500">ℹ️</span>
            </label>
            <textarea
              name="aboutus"
              value={gameRulesData.aboutus}
              onChange={handleInputChange}
              rows="6"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Tell players about your company, mission, and values..."
              required
            />
            <p className="text-sm text-gray-500 mt-1">Company information, mission, and background</p>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-2 border border-gray-300 text-black rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-colors"
              disabled={isLoading}
            >
              Reset Form
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Updating...' : 'Update Game Rules'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GameRulesPage