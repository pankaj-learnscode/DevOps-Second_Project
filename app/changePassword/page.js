"use client"
import React, { useState } from 'react'
import { ChevronLeftIcon } from '@heroicons/react/24/outline'

const page = () => {

  const [current , setCurrent] = useState('')
  const [newpass , setNewpass] = useState('')
  const [confirm , setConfirm] = useState('')


  const passwordUpdate = async (e) => {
    e.preventDefault();
    const phone  = localStorage.getItem('phone')
    const res = await fetch('/api/changeUserPass', {
      method: 'POST',
      headers: {
        'Content-type': 'application/json'
      },
      body: JSON.stringify({phone, current,  newpass , confirm})

    } )
    const data = await res.json();
    console.log(data)
    if(data.status === 'success'){
      alert('Password updated successfully')
    } else {
      alert(data.message || 'An error occurred')
    }
  }

  return (
    <div className=''>
     <div className="min-h-screen flex-col  bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500  flex items-center justify-center p-4">
  <div className="bg-white shadow-2xl rounded-3xl w-full max-w-md p-8 relative overflow-hidden">

    <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-left">
    <button 
          onClick={() => window.history.back()}
          className="rounded-full hover:bg-white/10 transition-colors border-2 border-black mr-2"
        >
          <ChevronLeftIcon className="w-6 h-6 text-black" />
        </button>
      Change Password
    </h2>

    <form className="space-y-6" onSubmit={passwordUpdate} >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
        <input type="password" id="current-password" placeholder="Enter current password" value={current} onChange={(e) => setCurrent(e.target.value)} 
               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-300" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
        <input type="password" id="new-password" placeholder="Enter new password" value={newpass} onChange={(e) => setNewpass(e.target.value)}
               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-300" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
        <input type="password" id="confirm-password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none transition duration-300" />
      </div>

      <button type="submit" 
              className="w-full  bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500  text-white font-bold py-3 rounded-xl shadow-lg transform hover:scale-105 transition duration-300">
        Update Password
      </button>
    </form>
  </div>
</div>

    </div>
  )
}

export default page