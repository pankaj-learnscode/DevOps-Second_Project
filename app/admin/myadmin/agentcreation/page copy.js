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
    const [showUsersListModal, setShowUsersListModal] = useState(false);    // Subordinate Users Modal

    // *** NEW STATES FOR SUBORDINATE USERS MODAL (Added) ***
    const [subordinateUsers, setSubordinateUsers] = useState([]);
    const [subordinateUsersError, setSubordinateUsersError] = useState(null);
    const [isSubordinateLoading, setIsSubordinateLoading] = useState(false);
    // **********************************************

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

    // HANDLER: For checkbox changes in the 'Create Agent' form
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

    // HANDLER: For permission changes in the 'Update Agent' modal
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
                    deposit: 0,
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

    // Action handlers for new buttons
    const openViewDetailsModal = (user) => {
        setSelectedUser(user);
        setShowViewDetailsModal(true);
    };

    const openUsersListModal = (user) => {
        setSelectedUser(user);
        setShowUsersListModal(true);
        fetchSubordinateUsers(user._id); // Trigger fetch
    };

    // Close handlers for new modals
    const closeViewDetailsModal = () => {
        setShowViewDetailsModal(false);
        setSelectedUser(null);
    };

    const closeUsersListModal = () => {
        setShowUsersListModal(false);
        setSelectedUser(null);
        setSubordinateUsers([]); // Clear data on close
        setSubordinateUsersError(null);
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

    // *** NEW: Function to fetch subordinate users ***
    const fetchSubordinateUsers = async (agentId) => {
        if (!agentId) return;

        setIsSubordinateLoading(true);
        setSubordinateUsers([]);
        setSubordinateUsersError(null);

        try {
            // NOTE: Replace this with your actual API endpoint for fetching subordinates
            const response = await fetch(`/api/userManagement/subordinates?agentId=${agentId}`);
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


    // Main Component Render
    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Agent Management</h1>

            {/* Tab Navigation */}
            <div className="mb-4 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`
                            ${activeTab === 'create'
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }
                            whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                        `}
                    >
                        <FaUserPlus className="inline-block mr-2" /> Create Agent
                    </button>
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`
                            ${activeTab === 'list'
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }
                            whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                        `}
                    >
                        <FaUsers className="inline-block mr-2" /> Agent List
                    </button>
                </nav>
            </div>

            {/* Create Agent Tab Content */}
            {activeTab === 'create' && (
                <div className="max-w-xl mx-auto p-6 bg-white shadow-lg rounded-lg">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">New Agent Details</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Phone */}
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                            <input
                                type="text"
                                id="phone"
                                value={formData.phone}
                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <input
                                type="password"
                                id="password"
                                value={formData.password}
                                onChange={(e) => handleInputChange('password', e.target.value)}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                            {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                            )}
                        </div>

                        {/* User Status */}
                        <div>
                            <label htmlFor="userStatus" className="block text-sm font-medium text-gray-700">Status</label>
                            <select
                                id="userStatus"
                                value={formData.userStatus}
                                onChange={(e) => handleInputChange('userStatus', e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="blocked">Blocked</option>
                            </select>
                        </div>

                        {/* Permissions Checkboxes */}
                        <fieldset className="border p-4 rounded-md space-y-2">
                            <legend className="text-sm font-medium text-gray-700">Permissions</legend>
                            {[
                                'view_dashboard', 'manage_users', 'process_deposits', 'process_withdrawals', 'edit_profile'
                            ].map((permission) => (
                                <div key={permission} className="flex items-center">
                                    <input
                                        id={`perm-${permission}`}
                                        name="permissions"
                                        type="checkbox"
                                        checked={formData.permissions.includes(permission)}
                                        onChange={(e) => handleCheckboxChange('permissions', permission, e.target.checked)}
                                        className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                    />
                                    <label htmlFor={`perm-${permission}`} className="ml-3 text-sm text-gray-600 capitalize">
                                        {permission.replace(/_/g, ' ')}
                                    </label>
                                </div>
                            ))}
                        </fieldset>

                        <button
                            type="submit"
                            disabled={isLoading || formData.password !== formData.confirmPassword}
                            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white
                                ${isLoading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'}`}
                        >
                            {isLoading ? 'Creating...' : 'Create Agent'}
                        </button>
                    </form>
                </div>
            )}

            {/* Agent List Tab Content */}
            {activeTab === 'list' && (
                <div className="bg-white p-6 shadow-lg rounded-lg">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-700">Registered Agents ({filteredUsers.length})</h2>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search by phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>
                    </div>

                    <div className="overflow-x-auto border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredUsers.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.phone}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                                                ${user.userStatus === 'active' ? 'bg-green-100 text-green-800' :
                                                  user.userStatus === 'inactive' ? 'bg-yellow-100 text-yellow-800' :
                                                  'bg-red-100 text-red-800'}`}>
                                                {user.userStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex space-x-2">
                                                {/* Edit Button */}
                                                <button onClick={() => openUpdateModal(user)} className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full bg-indigo-50 hover:bg-indigo-100 transition">
                                                    <FaEdit className="w-5 h-5" />
                                                </button>
                                                {/* Delete Button */}
                                                <button onClick={() => openDeleteModal(user)} className="text-red-600 hover:text-red-900 p-1 rounded-full bg-red-50 hover:bg-red-100 transition">
                                                    <FaTrash className="w-5 h-5" />
                                                </button>
                                                {/* NEW: View Permissions Button */}
                                                <button onClick={() => openViewDetailsModal(user)} className="text-blue-600 hover:text-blue-900 p-1 rounded-full bg-blue-50 hover:bg-blue-100 transition" title="View Permissions">
                                                    <FaEye className="w-5 h-5" />
                                                </button>
                                                {/* NEW: View Subordinates Button */}
                                                <button onClick={() => openUsersListModal(user)} className="text-purple-600 hover:text-purple-900 p-1 rounded-full bg-purple-50 hover:bg-purple-100 transition" title="View Subordinate Users">
                                                    <FaUsers className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredUsers.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                                            No agents found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- Modals (Simplified for brevity, assuming they exist) --- */}

            {/* Update Modal (Placeholder) */}
            {showUpdateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Update Agent: {selectedUser?.phone}</h3>
                        {/* Update Form & Permissions Checkboxes using updateFormData and editingPermissions */}
                        <div className="flex justify-end mt-4">
                            <button onClick={() => setShowUpdateModal(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                            <button onClick={handleUpdate} disabled={isLoading} className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-md">Update</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal (Placeholder) */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                        <h3 className="text-lg font-semibold text-red-600 mb-4">Confirm Deletion</h3>
                        <p>Are you sure you want to delete agent **{selectedUser?.phone}**?</p>
                        <div className="flex justify-end mt-4 space-x-2">
                            <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                            <button onClick={handleDelete} disabled={isLoading} className="px-4 py-2 bg-red-600 text-white rounded-md">Delete</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* View Details/Permissions Modal (Placeholder) */}
            {showViewDetailsModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Permissions for Agent: {selectedUser?.phone}</h3>
                        <div className="space-y-2">
                            {/* Display logic for selectedUser.permissions */}
                            {(selectedUser?.permissions || []).map(p => (
                                <span key={p} className="inline-block bg-blue-100 text-blue-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded capitalize">
                                    {p.replace(/_/g, ' ')}
                                </span>
                            ))}
                            {(selectedUser?.permissions || []).length === 0 && (
                                <p className="text-gray-500 text-sm">No permissions assigned.</p>
                            )}
                        </div>
                        <div className="flex justify-end mt-6">
                            <button onClick={closeViewDetailsModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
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