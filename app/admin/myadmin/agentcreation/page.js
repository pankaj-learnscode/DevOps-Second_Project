"use client"
import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from "next/navigation";
import { FaUserPlus, FaUsers, FaSearch, FaEdit, FaTrash, FaEye } from 'react-icons/fa';



const AgentCreationPage = () => {
    const router = useRouter();
    const [formData, setFormData] = useState({
        phone: '',
        password: '',
        confirmPassword: '',
        userStatus: 'active',
        permissions: [], 
    })
    const [isLoading, setIsLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [activeTab, setActiveTab] = useState('create')
    const [users, setUsers] = useState([])
    const [showUpdateModal, setShowUpdateModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)

    // NEW State for the new buttons/modals
    const [showViewDetailsModal, setShowViewDetailsModal] = useState(false); // Permissions Modal
    const [showUsersListModal, setShowUsersListModal] = useState(false);    // Subordinate Users Modal

    // *** NEW STATES FOR SUBORDINATE USERS MODAL (Added) ***
    const [subordinateUsers, setSubordinateUsers] = useState([]);
    const [subordinateUsersError, setSubordinateUsersError] = useState(null);
    const [isSubordinateLoading, setIsSubordinateLoading] = useState(false);

    const [selectedUser, setSelectedUser] = useState(null)
    const [updateFormData, setUpdateFormData] = useState({
        phone: '',
        password: '',
        confirmPassword: '',
        deposit: 0,
        withdrawl: 0,
        userStatus: 'active'
    })

    // --- NEW STATE FOR PERMISSION EDITING IN UPDATE MODAL ---
    const [editingPermissions, setEditingPermissions] = useState([]);
    // --------------------------------------------------------

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    // NEW HANDLER: For checkbox changes in the 'Create Agent' form
    const handleCheckboxChange = (field, permissionName, isChecked) => {
        setFormData(prev => {
            const currentPermissions = prev[field];
            if (isChecked) {
                // Add permission
                return {
                    ...prev,
                    [field]: [...currentPermissions, permissionName]
                };
            } else {
                // Remove permission
                return {
                    ...prev,
                    [field]: currentPermissions.filter(p => p !== permissionName)
                };
            }
        });
    };

    const handleUpdateInputChange = (field, value) => {
        setUpdateFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    // NEW HANDLER: For permission changes in the 'Update Agent' modal
    const handleUpdatePermissionChange = (permissionName, isChecked) => {
       setEditingPermissions(prev => {
          if (isChecked) {
              if (!prev.includes(permissionName)) {
                  return [...prev, permissionName];
              }
              return prev;
            } else {
            return prev.filter(p => p !== permissionName);
          }
       });
    };
    // -------------------------------------------------------------



    // *** NEW: Function to fetch subordinate users ***
    const fetchSubordinateUsers = async (phone) => {
        if (!phone) return;

        setIsSubordinateLoading(true);
        setSubordinateUsers([]);
        setSubordinateUsersError(null);

        try {
            // NOTE: Replace this with your actual API endpoint for fetching subordinates
            const response = await fetch(`/api/subordinates?phone=${phone}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch subordinate users');
            }

            // Assuming the API returns an object with a 'subordinates' array
            setSubordinateUsers(data.subordinates || []);
        } catch (error) {
            console.error('Error fetching subordinate users:', error);
            setSubordinateUsersError(error.message || 'An error occurred while fetching.');
            setSubordinateUsers([]);
        } finally {
            setIsSubordinateLoading(false);
        }
    };
    // ************************************************



    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            if (formData.password !== formData.confirmPassword) {
                throw new Error('Passwords do not match')
            }

            const response = await fetch('/api/agentCreation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'create',
                    phone: formData.phone,
                    password: formData.password,
                    userStatus: formData.userStatus,
                    permissions: formData.permissions, // Include permissions
                }),
            })

            const data = await response.json();

            if (!response.ok) {
                console.log('Error:', data.message || 'Failed to create user')
                throw new Error(data.message || 'Failed to create user')
            } else {
                alert('Agent created successfully!')

                setFormData({
                    phone: '',
                    password: '',
                    confirmPassword: '',
                    userStatus: 'active',
                    permissions: [], // Reset permissions
                })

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
            if (updateFormData.password && updateFormData.password !== updateFormData.confirmPassword) {
                throw new Error('Passwords do not match')
            }

            const response = await fetch('/api/agentCreation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'update',
                    userId: selectedUser._id,
                    phone: updateFormData.phone,
                    password: updateFormData.password || undefined,
                    userStatus: updateFormData.userStatus,
                    permissions: editingPermissions, // SEND THE NEW PERMISSIONS
                    // NOTE: Deposit/Withdrawl removed from UI, setting to 0 for API compliance
                    deposit: updateFormData.deposit || 0, 
                    withdrawl: 0,
                }),
            })

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update user')
            } else {
                alert('Agent updated successfully!')
                setShowUpdateModal(false)
                setSelectedUser(null)
                setEditingPermissions([]); // Reset editing state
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
            const response = await fetch('/api/agentCreation', {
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
                alert('Agent deleted successfully!')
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
        setEditingPermissions(user.permissions || []); // Initialize permissions state
        setUpdateFormData({
            phone: user.phone,
            password: '',
            confirmPassword: '',
            deposit: 0,
            withdrawl: 0,
            userStatus: user.userStatus || 'active'
        })
        setShowUpdateModal(true)
    }

    const openDeleteModal = (user) => {
        setSelectedUser(user)
        setShowDeleteModal(true)
    }

    // NEW: Action handlers for new buttons
    const openViewDetailsModal = (user) => {
        setSelectedUser(user);
        setShowViewDetailsModal(true);
    };

    const openUsersListModal = (user) => {
        setSelectedUser(user);
        setShowUsersListModal(true);
        fetchSubordinateUsers(user.phone); // Trigger fetch
    };
    
    // NEW: Close handlers for new modals
    const closeViewDetailsModal = () => {
        setShowViewDetailsModal(false);
        setSelectedUser(null);
    };

    const closeUsersListModal = () => {
        setShowUsersListModal(false);
        setSelectedUser(null);
    };


    const getUsers = async() => {
        try {
            const response = await fetch("/api/agentCreation")
            const data = await response.json();
            setUsers(data || []); 
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        }
    }

    useEffect(() => {
        getUsers();
    }, []);

    const handlerouter = (phone) => {
        router.push(`/admin/myadmin/usercreation/${phone}`)
    }

    // Filter users based on search term
    const filteredUsers = useMemo(() => {
        return users.filter(user =>
            user.phone?.includes(searchTerm)
        )
    }, [users, searchTerm]);
    
    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

return (
    <div className="min-h-screen bg-gray-100 p-6 w-full text-black">
        
        {/* Header */}
        <div className="mb-6">
            <div className="flex items-center">
                <div className="w-0 h-0 border-l-8 border-l-blue-600 border-t-4 border-t-transparent border-b-4 border-b-transparent mr-3"></div>
                <h1 className="text-2xl font-bold text-blue-600">Agent Management</h1>
            </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
            <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                    {/* Create Agent Tab */}
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'create'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        Create Agent
                    </button>

                    {/* Agent List Tab */}
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'list'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        Agent List
                    </button>
                    
                </nav>
            </div>
        </div>

        {/* Content */}
        {activeTab === 'create' ? (
        /* Create User Form */
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Create New Agent</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Input Fields (Phone, Password, Confirm Password) */}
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
                     <div>
                        <label htmlFor="userStatus" className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            id="userStatus"
                            value={formData.userStatus}
                            onChange={(e) => handleInputChange('userStatus', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="suspended">Suspended</option>
                        </select>
                    </div>
                </div>

                <hr className="my-6 border-gray-200" />

                {/* Permissions Checkbox Fields (Updated) */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 mt-4">Agent Permissions</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {/* Define all permission names */}
                        {['Dashboard', 'User Creation', 'Game Creation', 'User Bet History', 'Game Rules', 'Support', 'Privacy'].map((permissionName) => (
                            <div key={permissionName} className="flex items-center">
                                <input
                                    id={`permission-${permissionName.toLowerCase().replace(/\s/g, '-')}`}
                                    name="permissions"
                                    type="checkbox"
                                    checked={formData.permissions.includes(permissionName)} 
                                    onChange={(e) => handleCheckboxChange('permissions', permissionName, e.target.checked)} 
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label
                                    htmlFor={`permission-${permissionName.toLowerCase().replace(/\s/g, '-')}`}
                                    className="ml-2 block text-sm font-medium text-gray-700"
                                >
                                    {permissionName}
                                </label>
                            </div>
                        ))}
                    </div>
                </div>
                
                <hr className="my-6 border-gray-200" />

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
                                <span>Create Agent</span>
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
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 md:mb-0">Agent List</h2>
                    
                    {/* Search */}
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search agents..."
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
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Phone</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Wallet</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Status</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Created At</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers
                            .sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
                            .map((user) => (
                                <tr key={user._id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm text-gray-900 border-b font-medium" title={user.phone}>
                                        {user.phone}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-gray-900 border-b">₹{user.wallet || 0}</td>
                                    <td className="px-4 py-3 text-sm text-gray-900 border-b">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.userStatus === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {user.userStatus}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-900 border-b">
                                        {/* Fallback to current date if createdAt is missing or invalid */}
                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'} 
                                    </td>
                                    <td className="px-4 py-3 text-sm border-b">
                                        <div className="flex space-x-2 items-center">
                                            
                                            {/* Edit Button */}
                                            <button
                                                onClick={() => openUpdateModal(user)}
                                                className="text-blue-600 hover:text-blue-800 p-1"
                                                title="Edit Agent"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>

                                            {/* NEW: View Agent Details (Permissions) Button */}
                                            <button
                                                onClick={() => openViewDetailsModal(user)}
                                                className="text-green-600 hover:text-green-800 p-1"
                                                title="View Agent Permissions"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>

                                            {/* NEW: View Subordinate Users Button */}
                                            <button
                                                onClick={() => openUsersListModal(user)}
                                                className="text-purple-600 hover:text-purple-800 p-1"
                                                title="View Subordinate Users"
                                            >
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" >
                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20v-2a3 3 0 00-5.356-1.857M9.28 9a3 3 0 116 0m-7.14 0h2m4.14 0h2m-6 6a3 3 0 11-6 0 3 3 0 016 0zM4 6h16M4 12h16M4 18h16" />
                                            </svg>
                                            </button>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => openDeleteModal(user)}
                                                className="text-red-600 hover:text-red-800 p-1"
                                                title="Delete Agent"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

                {/* No results message */}
                {filteredUsers.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        No users found matching your search criteria.
                    </div>
                )}
            </div>
        ) : null}

        {/* --- MODALS --- */}

       {/* Update User Modal */}
       {showUpdateModal && (
       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Update Agent: {selectedUser?.phone}
            </h3>
            
            <form onSubmit={handleUpdate} className="space-y-4">
                
                {/* 1. Phone Update (Unchanged) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input
                        type="text"
                        value={updateFormData.phone}
                        onChange={(e) => handleUpdateInputChange('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={selectedUser?.phone}
                    />
                </div>
                
                {/* 2. Status Update (Unchanged) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                        value={updateFormData.userStatus}
                        onChange={(e) => handleUpdateInputChange('userStatus', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                    </select>
                </div> 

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

                {/* 3. Permissions Checkbox Fields (FIX APPLIED HERE) */}
                <div className="pt-2">
                    <h4 className="text-md font-semibold text-gray-800 mb-3">Update Permissions</h4>
                    <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto pr-2 border p-2 rounded-md bg-gray-50">
                        {/* Define all potential permission names (copied from the Create form) */}
                        {['Dashboard', 'User Creation', 'Game Creation', 'User Bet History', 'Game Rules', 'Support', 'Privacy'].map((permissionName) => (
                            <div key={`update-permission-${permissionName}`} className="flex items-center">
                                <input
                                    id={`update-permission-${permissionName.toLowerCase().replace(/\s/g, '-')}`}
                                    name="updatePermissions"
                                    type="checkbox"
                                    // *** THE FIX ***
                                    checked={editingPermissions.includes(permissionName)} 
                                    // *** END FIX ***
                                    onChange={(e) => handleUpdatePermissionChange(permissionName, e.target.checked)} 
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label
                                    htmlFor={`update-permission-${permissionName.toLowerCase().replace(/\s/g, '-')}`}
                                    className="ml-2 block text-sm font-medium text-gray-700"
                                >
                                    {permissionName}
                                </label>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Changes apply immediately upon update.</p>
                </div>
                
                {/* 4. Password Update (Unchanged) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Password (leave blank to keep current)</label>
                    <input
                        type="password"
                        value={updateFormData.password}
                        onChange={(e) => handleUpdateInputChange('password', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                
                    {/* 5. Confirm Password (Unchanged) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                        <input type="password" value={updateFormData.confirmPassword}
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
                        {isLoading ? 'Updating...' : 'Update Agent'}
                    </button>
                    </div>
                </form>
            </div>
        </div>
        )}



        {/* Delete User Modal */}
        {showDeleteModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Delete User</h3>
                    <p className="text-gray-600 mb-6">
                        Are you sure you want to delete user **{selectedUser?.phone}**? This action cannot be undone.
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

        {/* NEW: Agent Permissions Modal (View Details) */}
        {showViewDetailsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-lg p-6 w-full max-w-lg">
                 <h3 className="text-lg font-semibold text-gray-800 mb-4">
                     Permissions for Agent: {selectedUser?.phone}
                 </h3>
            
                 <p className="text-sm text-gray-600 mb-4">
                    Below is a list of permissions and roles assigned to this agent.
                 </p>
            
                <div className="border border-gray-200 rounded-lg p-4 max-h-80 overflow-y-auto">
                   <ul className="space-y-2">
                    
                    {/* --- UPDATED LOGIC HERE --- 
                      1. Check if selectedUser and selectedUser.permissions exist.
                      2. Use a fallback array [] if permissions is null/undefined.
                    */}
                    {(selectedUser?.permissions || []).map((permission, index) => (
                        <li key={index} className="flex items-start text-sm text-gray-800">
                            {/* Checkmark icon for visual cue */}
                            <svg className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.24A1.999 1.999 0 0017.92 4H6.08a2 2 0 00-1.697 3.08l.75 1.5A2 2 0 005.97 10h12.06a2 2 0 001.637-2.42l.75-1.5z" />
                            </svg>
                            <span>{permission}</span>
                        </li>
                    ))}

                    {/* Show a message if no permissions are assigned */}
                    {(selectedUser?.permissions?.length === 0 || !selectedUser?.permissions) && (
                        <li className="text-sm text-gray-500 italic">
                            No specific permissions assigned. (Default access may apply)
                        </li>
                    )}
                    </ul>
                </div>

                <div className="flex justify-end mt-6">
                     <button onClick={closeViewDetailsModal}
                     className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                     Close
                     </button>
                </div>
              </div>
        </div>
        )}


        {/* NEW: Subordinate Users Modal (Users List) */}
{showUsersListModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Subordinate Users for Agent: {selectedUser?.phone}</h3>

                        <p className="text-sm text-gray-600 mb-4">
                            This list shows users directly managed by **{selectedUser?.phone}** (Live Data).
                        </p>

                        <div className="overflow-x-auto border border-gray-200 rounded-lg max-h-96">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Name/Phone</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance (₹)</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {/* Conditional Rendering based on state */}

                                    {isSubordinateLoading && (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-4 text-center text-sm text-blue-600">
                                                Loading subordinate users...
                                            </td>
                                        </tr>
                                    )}

                                    {!isSubordinateLoading && subordinateUsersError && (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-4 text-center text-sm text-red-600 font-medium">
                                                🚨 {subordinateUsersError}
                                            </td>
                                        </tr>
                                    )}

                                    {!isSubordinateLoading && subordinateUsers.length === 0 && !subordinateUsersError && (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500">
                                                No subordinate users found for this agent.
                                            </td>
                                        </tr>
                                    )}

                                    {/* Map over the fetched state data */}
                                    {!isSubordinateLoading && subordinateUsers.map((user) => (
                                        // Using _id or a fallback id/phone for key/display, adjust based on actual user object structure
                                        <tr key={user._id || user.id || user.phone}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user._id || user.id || 'N/A'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.phone || user.name || 'N/A'}</td>
                                            {/* Safely display balance, assuming 'balance' is a number */}
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{user.balance !== undefined ? user.balance.toFixed(2) : '0.00'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={closeUsersListModal}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}    
        </div>
    )
}

export default AgentCreationPage