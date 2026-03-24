import { NextResponse } from 'next/server';
import dbConnect from "@/lib/dbConnect";    // Adjust path to your dbConnect utility
import Agent from '@/models/Agent';         // Adjust path to your Agent model

// --- GET Method (Read/Fetch All Agents) ---
export async function GET() {
    // 1. Connect to the database
    await dbConnect();

    try {
        // 2. Fetch all agents, excluding the password field for security
        const agents = await Agent.find({}).select('-password').sort({ createdAt: -1 });
        
        return NextResponse.json(agents, { status: 200 });
        
    } catch (error) {
        console.error('Error fetching agents:', error);
        return NextResponse.json({ message: 'Failed to fetch agents', error: error.message }, { status: 500 });
    }
}


// --- POST Method (Create, Update, Delete) ---
export async function POST(request) {
    // 1. Connect to the database
    await dbConnect();

    try {
        const body = await request.json();
        const { action, userId, phone, password, deposit, withdrawl, userStatus, permissions } = body;

        switch (action) {
            case 'create':
                // --- 1. CREATE Agent ---
                if (!phone || !password) {
                    return NextResponse.json({ message: 'Missing phone or password for creation' }, { status: 400 });
                }

                // Check if agent already exists
                const existingAgent = await Agent.findOne({ phone });
                if (existingAgent) {
                    return NextResponse.json({ message: 'Agent with this phone number already exists' }, { status: 409 });
                }

                // WARNING: STORING PLAIN PASSWORD
                const plainPassword = password; 
                
                const newAgent = new Agent({
                    phone,
                    password: plainPassword,
                    userStatus: userStatus || 'active',
                    permissions: permissions || [],
                    wallet: 0, // Initialize wallet
                });

                await newAgent.save();

                return NextResponse.json({ message: 'Agent created successfully', agent: newAgent.phone }, { status: 201 });

            case 'update':
                // --- 2. UPDATE Agent (FIXED PERMISSIONS) ---
                if (!userId) {
                    return NextResponse.json({ message: 'Missing userId for update' }, { status: 400 });
                }
                
                const updateFields = {};
                
                // Handle password update
                if (password) {
                    updateFields.password = password; // Storing plain password
                }

                // Handle status update
                if (userStatus) updateFields.userStatus = userStatus;
                if (phone) updateFields.phone = phone;

                // ⭐ FIX: Include permissions for update
                // The client-side sends the full, desired list of permissions.
                if (permissions !== undefined) {
                    updateFields.permissions = permissions;
                }


                // Handle wallet adjustments (Deposit/Withdrawal)
                const agentToUpdate = await Agent.findById(userId);
                if (!agentToUpdate) {
                    return NextResponse.json({ message: 'Agent not found' }, { status: 404 });
                }
                
                let newWallet = agentToUpdate.wallet;
                if (deposit && deposit > 0) {
                    newWallet += Number(deposit);
                }
                if (withdrawl && withdrawl > 0) {
                    newWallet -= Number(withdrawl);
                    if (newWallet < 0) {
                         return NextResponse.json({ message: 'Insufficient funds for withdrawal' }, { status: 400 });
                    }
                }
                updateFields.wallet = newWallet; // Include wallet in the updateFields

                // Perform the update
                const updatedAgent = await Agent.findByIdAndUpdate(
                    userId,
                    { $set: updateFields },
                    { new: true, runValidators: true }
                ).select('-password');
                
                if (!updatedAgent) {
                    return NextResponse.json({ message: 'Agent not found or update failed' }, { status: 404 });
                }

                return NextResponse.json({ message: 'Agent updated successfully', agent: updatedAgent.phone }, { status: 200 });

            case 'delete':
                // --- 3. DELETE Agent (Unchanged) ---
                if (!userId) {
                    return NextResponse.json({ message: 'Missing userId for deletion' }, { status: 400 });
                }
                
                const deletedAgent = await Agent.findByIdAndDelete(userId);

                if (!deletedAgent) {
                    return NextResponse.json({ message: 'Agent not found or deletion failed' }, { status: 404 });
                }

                return NextResponse.json({ message: `Agent ${deletedAgent.phone} deleted successfully` }, { status: 200 });

            default:
                return NextResponse.json({ message: 'Invalid action provided' }, { status: 400 });
        }
    } catch (error) {
        console.error('API Error:', error);
        
        // Handle MongoDB duplicate key error (E11000)
        if (error.code === 11000) {
            return NextResponse.json({ message: 'A user with this phone number already exists.' }, { status: 409 });
        }
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        return NextResponse.json({ message: 'An unexpected error occurred', error: error.message }, { status: 500 });
    }
}