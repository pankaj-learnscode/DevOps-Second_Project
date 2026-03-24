"use client"
import React, { useState, useEffect } from 'react'

const PrivacyPage = () => {
  
  const [privacyData, setPrivacyData] = useState({
    policy: ''
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setPrivacyData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  useEffect(() => {
    fetchPrivacyData()
  }, [])

  const fetchPrivacyData = async () => {
     try{
       setIsLoading(true)
       const response = await fetch('/api/support')
       if(response.ok){
         const data = await response.json();
         setPrivacyData(data.policy || {
          policy: ''
         })
       }
     }catch(error){
      console.error('Error fetching privacy data:', error)
      setMessage('Error loading privacy data')
     } finally {
       setIsLoading(false)
     }
  }

const handleSubmit = async (e) => {

  e.preventDefault()
    setIsLoading(true)
    setMessage('')
    
    console.log('Submitting privacy data:', privacyData)
    
    try {
      const response = await fetch('/api/support', {
        method:'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(privacyData),
      })
      
      if(response.ok){
        const responseData = await response.json()
        console.log('API Response:', responseData)
        setMessage('Privacy Policy saved successfully!')
        await fetchPrivacyData()
      }else{
        const errorData = await response.json()
        console.error('API Error:', errorData)
        setMessage('Failed to save Privacy Policy')
      }
    } catch (error) {
      console.error('Error saving privacy policy:', error)
      setMessage('Error saving privacy policy')
    } finally {
      setIsLoading(false)
    }
    
  }

  const handleReset = () => {
    setPrivacyData({
      policy: ''
    })
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-white p-6 w-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-md">
          <span className="text-xl font-bold mr-2">🔒</span>
          <span className="text-lg font-semibold">Privacy Policy Management</span>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-black mb-2">Privacy Policy Form</h2>
          <p className="text-black">Update your website's privacy policy information</p>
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
          {/* Basic Information */}
          <div className="">
            <div className="w-full">
              <label className="block text-sm font-medium text-black mb-2">
                Policy
              </label>
              <textarea
                name="policy"
                value={privacyData.policy}
                onChange={handleInputChange}
                className="w-full h-full px-3 py-2 border text-black border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your privacy policy content..."
                rows="10"
                required
              />
            </div>


            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Updated *
              </label>
              <input
                type="date"
                name="lastUpdated"
                value={privacyData.lastUpdated}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Company Name *
              </label>
              <input
                type="text"
                name="companyName"
                value={privacyData.companyName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your Company Name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Contact Email *
              </label>
              <input
                type="email"
                name="contactEmail"
                value={privacyData.contactEmail}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="privacy@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Contact Phone
              </label>
              <input
                type="tel"
                name="contactPhone"
                value={privacyData.contactPhone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Website URL *
              </label>
              <input
                type="url"
                name="websiteUrl"
                value={privacyData.websiteUrl}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://www.yourwebsite.com"
                required
              />
            </div> */}
          </div>

          {/* <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Data Collection Policy *
              </label>
              <textarea
                name="dataCollection"
                value={privacyData.dataCollection}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe what personal information you collect from users..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Data Usage Policy *
              </label>
              <textarea
                name="dataUsage"
                value={privacyData.dataUsage}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Explain how you use the collected data..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Data Sharing Policy *
              </label>
              <textarea
                name="dataSharing"
                value={privacyData.dataSharing}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe if and how you share data with third parties..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                User Rights *
              </label>
              <textarea
                name="userRights"
                value={privacyData.userRights}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Explain user rights regarding their data (access, deletion, etc.)..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Cookies Policy
              </label>
              <textarea
                name="cookiesPolicy"
                value={privacyData.cookiesPolicy}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe your cookies usage and how users can manage them..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Security Measures
              </label>
              <textarea
                name="securityMeasures"
                value={privacyData.securityMeasures}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe the security measures you implement to protect user data..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Children's Privacy
              </label>
              <textarea
                name="childrenPrivacy"
                value={privacyData.childrenPrivacy}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Explain your policy regarding children under 13 years old..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                International Data Transfers
              </label>
              <textarea
                name="internationalTransfers"
                value={privacyData.internationalTransfers}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe if you transfer data internationally and compliance measures..."
              />
            </div>

            <div>
                              <label className="block text-sm font-medium text-black mb-2">
                Changes to Privacy Policy
              </label>
              <textarea
                name="changesPolicy"
                value={privacyData.changesPolicy}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Explain how users will be notified of policy changes..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Additional Contact Information
              </label>
              <textarea
                name="contactInfo"
                value={privacyData.contactInfo}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Any additional contact methods or information..."
              />
            </div>
          </div> */}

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
              {isLoading ? 'Saving...' : 'Save Privacy Policy'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PrivacyPage