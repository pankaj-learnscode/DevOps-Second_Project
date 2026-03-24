"use client"
import React, { useState, useEffect } from 'react'

const SupportPage = () => {
  const [supportData, setSupportData] = useState({
    whatsapp: '',
    phone: '',
    email: '',
    telegram: ''
  })

  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Fetch existing support data
  useEffect(() => {
    fetchSupportData()
  }, [])

  const fetchSupportData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/support')
      if (response.ok) {
        const data = await response.json()
        setSupportData(data.support || {
          whatsapp: '',
          phone: '',
          email: '',
          telegram: ''
        })
      }
    } catch (error) {
      console.error('Error fetching support data:', error)
      setMessage('Error loading support data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setSupportData(prev => ({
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
        body: JSON.stringify(supportData),
      })

      if (response.ok) {
        setMessage('Support information updated successfully!')
        // Refresh data
        await fetchSupportData()
      } else {
        setMessage('Failed to update support information')
      }
    } catch (error) {
      console.error('Error updating support data:', error)
      setMessage('Error updating support information')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setSupportData({
      whatsapp: '',
      phone: '',
      email: '',
      telegram: ''
    })
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-white text-black p-6 w-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-md">
          <span className="text-xl font-bold mr-2">📞</span>
          <span className="text-lg font-semibold">Support Contact Management</span>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-lg shadow-md p-6 w-full">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-black mb-2">Support Contact Form</h2>
          <p className="text-black">Manage your support contact information for users</p>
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
          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                WhatsApp Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-green-500 text-lg">📱</span>
                </div>
                <input
                  type="text"
                  name="whatsapp"
                  value={supportData.whatsapp}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">Include country code (e.g., +91)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Phone Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-blue-500 text-lg">☎️</span>
                </div>
                <input
                  type="tel"
                  name="phone"
                  value={supportData.phone}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">Support helpline number</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-red-500 text-lg">✉️</span>
                </div>
                <input
                  type="email"
                  name="email"
                  value={supportData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="support@yourcompany.com"
                  required
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">Support email address</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Telegram Username *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-blue-400 text-lg">📬</span>
                </div>
                <input
                  type="text"
                  name="telegram"
                  value={supportData.telegram}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  placeholder="@support_username"
                  required
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">Include @ symbol if applicable</p>
            </div>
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
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Updating...' : 'Update Support Info'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SupportPage