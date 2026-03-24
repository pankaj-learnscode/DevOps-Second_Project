'use client'

import React, { useState } from 'react'
import { 
  UserIcon, 
  WifiIcon,
  ClockIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

const Login = () => {
  const [mobileNumber, setMobileNumber] = useState('')
  const [password, setPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!acceptTerms) {
      alert('Please accept the terms and conditions')
      return
    }
    
    try {
      const response = await fetch("/api/userCreation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login",
          phone: mobileNumber,
          password: password,
        })
      })

      const data = await response.json();
      console.log(data);

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      } else {
        // Store user data in localStorage or session
        localStorage.setItem('user', JSON.stringify(data.user))
        localStorage.setItem('phone', mobileNumber)
        console.log('Login successful:', data.user)
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      alert(error.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen bg-white">

      {/* Logo Section */}
      <div className="flex flex-col items-center py-8">
        <div className="relative">
           <Image src="/sattaymji.png" alt="logo" width={140} height={140} className='w-45 h-45' />
        <h1 className="text-3xl font-bold mt-6 mb-8 text-black text-center">Login</h1>
        </div>
        
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="px-6 space-y-4 p-4 ">
        {/* Mobile Number Input */}
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <UserIcon className="w-5 h-5 text-black" />
          </div>
          <input
            type="text"
            placeholder="User ID"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-black rounded-lg text-black placeholder-black placeholder-font-bold "
            required
          />
        </div>
        
        {/* Password Input */}
        <div className="relative bg-white">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <LockClosedIcon className="w-5 h-5 text-black" />
          </div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-black rounded-lg text-black placeholder-black placeholder-font-bold "
            required
          />
        </div>

        {/* Terms and Conditions */}
        <div className="flex items-start space-x-3 pt-2">
          <input
            type="checkbox"
            id="terms"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="w-5 h-5 border-2 border-amber-400 rounded mt-1 focus:ring-amber-400 text-amber-600"
          />
          <label htmlFor="terms" className="text-sm leading-relaxed">
            <span className="text-black">I have read </span>
            <span className="text-black ">Privacy Policy</span>
            <span className="text-black"> and </span>
            <span className="text-black">Term & Condition</span>
          </label>
        </div>

        {/* Primary Login Button */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-amber-900 font-bold py-3 rounded-full mt-6 hover:from-amber-500 hover:via-yellow-500 hover:to-amber-600 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-lg hover:shadow-xl"
        >
          Login
        </button>

        {/* OR Separator */}
        {/* <div className="flex items-center my-6">
          <div className="flex-1 h-px bg-white"></div>
          <span className="px-4 text-white font-medium">OR</span>
          <div className="flex-1 h-px bg-white"></div>
        </div> */}

        {/* Secondary Login Button */}
        {/* <button
          type="button"
          onClick={handlePasswordLogin}
          className="w-full bg-gradient-to-r from-[#FF5310] to-[#FF0973] text-white font-bold py-3 rounded-full hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#FF0973]"
        >
          Login with Password
        </button> */}

        {/* Signup Link */}
        {/* <div className="text-center mt-6">
          <span className="text-white">Don't have an account? </span>
          <Link href="/user/signup" className="text-[#FF0973] cursor-pointer hover:underline">Signup Here</Link>
        </div> */}
      </form>

      {/* Bottom Spacing for Navigation */}
      <div className="h-20"></div>
    </div>
  )
}

export default Login