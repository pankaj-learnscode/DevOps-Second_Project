"use client"
import React, { useState, useEffect } from 'react'
import { useRouter } from "next/navigation";

const UserCreationPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
    confirmPassword: '',
    userStatus: 'active'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('create')
  const [users, setUsers] = useState([])
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [updateFormData, setUpdateFormData] = useState({
    phone: '',
    password: '',
    confirmPassword: '',
    // wallet: 0,
    deposit:0,
    withdrawl:0,
    userStatus: 'active'
  })



    const [bethistory , setBethistory] = useState([])
    const [searchGame , setSearchGame] = useState('');
    const [searchRound , setSearchRound] = useState('');
    const [searchDate, setSearchDate] = useState('')
  
    const fetchBethistory = async () =>{
      try {
        const response = await fetch('/api/bet')
        const data = await response.json();
        setBethistory(data.bets || []); // Access the bets array from the response
        console.log("bet history",data);
      } catch (error) {
        console.error('Error fetching bet history:', error);
        setBethistory([]); // Set empty array on error
      }
    }
  
    useEffect(() =>{
      fetchBethistory();
    }, [])
  

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleUpdateInputChange = (field, value) => {
    setUpdateFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // Validate passwords match
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      const response = await fetch('/api/userCreation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'create',
          phone: formData.phone,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          userStatus: formData.userStatus,
        }),
      })

      const data = await response.json();
      
      if (!response.ok) {
        console.log('Error:', data.message || 'Failed to create user')
        throw new Error(data.message || 'Failed to create user')
      } else {
        console.log('User created successfully!')
        alert('User created successfully!')
        
        // Reset form
        setFormData({
          phone: '',
          password: '',
          confirmPassword: '',
          userStatus: 'active'
        })
        
        // Refresh user list
        getUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to create user')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // Validate passwords match if both are provided
      if (updateFormData.password && updateFormData.password !== updateFormData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      const response = await fetch('/api/userCreation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'update',
          userId: selectedUser._id,
          phone: updateFormData.phone,
          password: updateFormData.password || undefined,
          confirmPassword: updateFormData.confirmPassword || undefined,
          // wallet: updateFormData.wallet,
          deposit:updateFormData.deposit,
          withdrawl:updateFormData.withdrawl,
          userStatus: updateFormData.userStatus,
        }),
      })

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update user')
      } else {
        alert('User updated successfully!')
        setShowUpdateModal(false)
        setSelectedUser(null)
        getUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to update user')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/userCreation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'delete',
          userId: selectedUser._id,
        }),
      })

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      } else {
        alert('User deleted successfully!')
        setShowDeleteModal(false)
        setSelectedUser(null)
        getUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to delete user')
    } finally {
      setIsLoading(false)
    }
  }

  const openUpdateModal = (user) => {
    setSelectedUser(user)
    setUpdateFormData({
      phone: user.phone,
      password: '',
      confirmPassword: '',
      // wallet: user.wallet || 0,
      userStatus: user.userStatus || 'active'
    })
    setShowUpdateModal(true)
  }

  const openDeleteModal = (user) => {
    setSelectedUser(user)
    setShowDeleteModal(true)
  }

  const getUsers = async() => {
    const response = await fetch("/api/userCreation")
    const data = await response.json();
    setUsers(data);
    console.log(data);
  }

  useEffect(() => {
    getUsers();
  }, []);

  const handlerouter = (phone) => {
    router.push(`/admin/myadmin/usercreation/${phone}`)
    console.log("Current user's phone:", phone);
  }

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.phone?.includes(searchTerm)
  )

  return (
    <div className="min-h-screen bg-gray-100 p-6 w-full text-black">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center">
          <div className="w-0 h-0 border-l-8 border-l-blue-600 border-t-4 border-t-transparent border-b-4 border-b-transparent mr-3"></div>
          <h1 className="text-2xl font-bold text-blue-600">User Management</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('create')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'create'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Create User
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'list'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              User List
            </button>
            <button
              onClick={() => setActiveTab('betHistory')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'betHistory'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Bet History
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'create' ? (
        /* Create User Form */
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Create New User</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone/Identifier Number*
                </label>
                <input
                  type="text"
                  id="phone"
                  required
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter phone or identifier"
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  required
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter password"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Confirm password"
                />
              </div>

              {/* Status */}
              {/* <div>
                <label htmlFor="userStatus" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>//
                <select
                  id="userStatus"
                  value={formData.userStatus}
                  onChange={(e) => handleInputChange('userStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div> */}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Create User</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : activeTab === 'list' ? (
        /* User List */
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 md:mb-0">User List</h2>
            
            {/* Search */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  {/* <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">ID</th> */}
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Phone</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Wallet</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Password</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Created At</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers
                .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    {/* <td className="px-4 py-3 text-sm text-gray-900 border-b">{user._id}</td> */}
                    <td
                    onClick={() => handlePhoneClick(user.phone)}
                    className="px-4 py-3 text-sm text-gray-900 border-b">{user.phone}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border-b">₹{user.wallet || 0}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border-b">{user.password}</td>
                    {/* <td className="px-4 py-3 text-sm border-b">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.status}
                      </span>
                    </td> */}
                    <td className="px-4 py-3 text-sm text-gray-900 border-b">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm border-b">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openUpdateModal(user)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => openDeleteModal(user)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>

                        <button
                          onClick={() => {
                            handlerouter(user.phone) 
                          }
                          } 
                          className=" rounded-sm p-2 bg-black text-white"
                        >
                         Transaction History
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* No results message */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No users found matching your search criteria.
            </div>
          )}
        </div>
      ): activeTab === 'betHistory' ? (
        <div className="min-h-screen w-[144vh] bg-gray-100 ">
  
        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-md p-6 ">
          {/* Card Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">All Bets</h2>
            
            <div className="flex flex-col sm:flex-row gap-4">

            <div className="flex flex-col sm:flex-row gap-4">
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
            </div>
          </div>
  
          {/* Bet History Table */}
          <div className="max-h-[600px] overflow-x-auto">
            <table className=" border-collapse border border-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Sr.No</th>
                  <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700 whitespace-nowrap">User Phone</th>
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
            .filter(bet => bet.gameName && bet.gameName.toLowerCase().includes(searchGame.toLowerCase()))
            .filter(bet => bet.roundId && bet.roundId.toLowerCase().includes(searchRound.toLowerCase()))
            .filter(bet => {
              if (!searchDate) return true;
              const betDate = new Date(bet.createdAt).toISOString().split("T")[0];
              return betDate === searchDate;
            })
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // sort from latest to oldest
            .map((bet, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{index + 1}</td>
                    <td className="border border-gray-200 px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{bet.userPhone}</td>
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
      ):null}

      {/* Update User Modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Update User</h3>
            
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input
                  type="text"
                  value={updateFormData.phone}
                  onChange={(e) => handleUpdateInputChange('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Leave blank to keep current"
                />
              </div>
              
              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Wallet Balance (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={updateFormData.wallet}
                  onChange={(e) => handleUpdateInputChange('wallet', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter wallet balance"
                />
              </div> */}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deposit Balance (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={updateFormData.deposit}
                  onChange={(e) => handleUpdateInputChange('deposit', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter to Deposit"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Withdrawl Balance (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={updateFormData.withdrawl}
                  onChange={(e) => handleUpdateInputChange('withdrawl', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter to Withdrawl"
                />
              </div>
              
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={updateFormData.userStatus}
                  onChange={(e) => handleUpdateInputChange('userStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div> 
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  value={updateFormData.password}
                  onChange={(e) => handleUpdateInputChange('password', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={updateFormData.confirmPassword}
                  onChange={(e) => handleUpdateInputChange('confirmPassword', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUpdateModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {isLoading ? 'Updating...' : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* Delete User Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Delete User</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete user <strong>{selectedUser?.phone}</strong>? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserCreationPage