'use client'

import React, { useState } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'
import Image from 'next/image'

const BankPage = () => {
  const [bankDetails, setBankDetails] = useState({
    bankName: '',
    ifscCode: '',
    accountNumber: '',
    accountHolderName: ''
  })

  const handleInputChange = (field, value) => {
    setBankDetails(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = () => {
    const { bankName, ifscCode, accountNumber, accountHolderName } = bankDetails
    
    if (!bankName.trim() || !ifscCode.trim() || !accountNumber.trim() || !accountHolderName.trim()) {
      alert('Please fill in all bank details')
      return
    }
    
    // Here you would typically save the bank details to your backend
    console.log('Saving bank details:', bankDetails)
    alert('Bank details saved successfully!')
  }


  return (
    <div className="min-h-screen bg-[#1D1F48] text-white">
      {/* Header */}
      <Link href="/profile" className="flex items-center p-5">
        <ArrowLeftIcon className="w-6 h-6 text-white" />
      </Link>

      {/* Main Content */}
      <div className="px-6 py-4">
        <h1 className="text-2xl font-bold text-center mb-8">Payment Profile</h1>
        
        {/* Bank Details Form */}
        <div className="space-y-4 mb-6">
          {/* Bank Name */}
          <div>
            <input
              type="text"
              placeholder="Bank Name"
              value={bankDetails.bankName}
              onChange={(e) => handleInputChange('bankName', e.target.value)}
              className="w-full px-4 py-3 bg-[#3E2D71] border border-gray-600 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF0973] focus:border-transparent"
            />
          </div>

          {/* Bank IFSC Code */}
          <div>
            <input
              type="text"
              placeholder="Bank Ifsc Code"
              value={bankDetails.ifscCode}
              onChange={(e) => handleInputChange('ifscCode', e.target.value)}
              className="w-full px-4 py-3 bg-[#3E2D71] border border-gray-600 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF0973] focus:border-transparent"
            />
          </div>

          {/* Account Number */}
          <div>
            <input
              type="text"
              placeholder="Account Number"
              value={bankDetails.accountNumber}
              onChange={(e) => handleInputChange('accountNumber', e.target.value)}
              className="w-full px-4 py-3 bg-[#3E2D71] border border-gray-600 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF0973] focus:border-transparent"
            />
          </div>

          {/* Account Holder Name */}
          <div>
            <input
              type="text"
              placeholder="Account Holder Name"
              value={bankDetails.accountHolderName}
              onChange={(e) => handleInputChange('accountHolderName', e.target.value)}
              className="w-full px-4 py-3 bg-[#3E2D71] border border-gray-600 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF0973] focus:border-transparent"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-[#FF5310] to-[#FF0973] text-white font-bold py-3 rounded-lg hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#FF0973] mb-2"
        >
          Save
        </button>

        {/* KYC Information */}
        <div className="rounded-lg p-4">
          <p className="text-[#FF0973] text-sm leading-relaxed">
            For withdrawing the balance from the app, your need to verify your detail for KYC (Know Your Customer). Our agents will verifying the detail.
          </p>
        </div>
      </div>

      {/* Bottom Spacing for Navigation */}
      <div className="h-20"></div>
    </div>
  )
}

export default BankPage 