"use client"
import React, { useState } from 'react'
import { 
  UserIcon, 
  PhoneIcon, 
  LockClosedIcon, 
  MapPinIcon,
  WifiIcon,
  SignalIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { useRouter } from 'next/navigation'

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    mobile: '',
    password: '',
    state: ''
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const router = useRouter()
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!acceptTerms) {
      alert('Please accept the terms and conditions')
      return
    }
    console.log('Signup data:', formData)
  }

  return (
    <div className="min-h-screen bg-[#1D1F48] text-white">
      {/* Logo Section */}
      <div className="flex flex-col items-center py-8">
        <div className="relative">
          {/* Shield Logo */}
          <div className="w-24 h-28 bg-gradient-to-r from-[#FF5310] to-[#FF0973] rounded-t-full relative">
            <div className="absolute inset-2 bg-[#1D1F48] rounded-t-full flex items-center justify-center">
              <span className="text-4xl font-bold bg-gradient-to-r from-[#FF5310] to-[#FF0973] bg-clip-text text-transparent">
                S
              </span>
            </div>
          </div>
          
          {/* Decorative Lines */}
          <div className="absolute -left-8 top-4 w-6 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
          <div className="absolute -left-6 top-6 w-4 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
          <div className="absolute -left-4 top-8 w-2 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
          
          <div className="absolute -right-8 top-4 w-6 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
          <div className="absolute -right-6 top-6 w-4 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
          <div className="absolute -right-4 top-8 w-2 h-0.5 bg-gradient-to-r from-[#FF5310] to-[#FF0973]"></div>
        </div>
        
        <h1 className="text-3xl font-bold mt-6 mb-8">SignUp</h1>
      </div>

      {/* Signup Form */}
      <form onSubmit={handleSubmit} className="px-6 space-y-4">
        {/* Username Input */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <UserIcon className="w-5 h-5 text-white" />
          </div>
          <input
            type="text"
            name="username"
            placeholder="User Name"
            value={formData.username}
            onChange={handleInputChange}
            className="w-full pl-12 pr-4 py-3 bg-[#706988] border border-white rounded-lg text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-[#FF0973]"
            required
          />
        </div>

        {/* Mobile Number Input */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <PhoneIcon className="w-5 h-5 text-white" />
          </div>
          <input
            type="tel"
            name="mobile"
            placeholder="Mobile Number"
            value={formData.mobile}
            onChange={handleInputChange}
            className="w-full pl-12 pr-4 py-3 bg-[#706988] border border-white rounded-lg text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-[#FF0973]"
            required
          />
        </div>

        {/* Password Input */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <LockClosedIcon className="w-5 h-5 text-white" />
          </div>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full pl-12 pr-4 py-3 bg-[#706988] border border-white rounded-lg text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-[#FF0973]"
            required
          />
        </div>

        {/* State Selection Input */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <MapPinIcon className="w-5 h-5 text-white" />
          </div>
          <select
            name="state"
            value={formData.state}
            onChange={handleInputChange}
            className="w-full pl-12 pr-10 py-3 bg-[#706988] border border-white rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#FF0973] appearance-none"
            required
          >
            <option value="" disabled>Select State</option>
            <option value="delhi">Delhi</option>
            <option value="mumbai">Mumbai</option>
            <option value="bangalore">Bangalore</option>
            <option value="chennai">Chennai</option>
            <option value="kolkata">Kolkata</option>
          </select>
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white"></div>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="flex items-start space-x-3 pt-2">
          <input
            type="checkbox"
            id="terms"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="w-5 h-5 border-2 border-[#FF5310] rounded mt-1 focus:ring-[#FF0973]"
          />
          <label htmlFor="terms" className="text-sm leading-relaxed">
            <span className="text-white">I have read </span>
            <span className="text-[#FF0973] cursor-pointer hover:underline">Privacy Policy and Term & Condition</span>
          </label>
        </div>

        {/* Signup Button */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-[#FF5310] to-[#FF0973] text-white font-bold py-3 rounded-full mt-6 hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#FF0973]"
        >
          Signup
        </button>

        {/* Login Link */}
        <div className="text-center mt-4">
          <span className="text-white">Already have an account! </span>
          <span className="text-[#FF0973] cursor-pointer hover:underline" onClick={() => router.push('/')}>Login here</span>
        </div>
      </form>

      {/* Bottom Spacing for Navigation */}
      <div className="h-20"></div>
    </div>
  )
}

export default Signup