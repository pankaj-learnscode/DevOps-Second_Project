import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import Agent from '@/models/Agent'; // Import Agent model
import { cookies } from 'next/headers'; // Import cookies for token access

// Helper function to extract agent phone from token and verify authorization
async function getAgentPhoneFromToken() {
    const cookieStore = cookies();
    const agentToken = cookieStore.get('agent_token')?.value;

    if (!agentToken) {
        return { authorized: false, message: "Authentication failed. Agent session required." };
    }

    // MOCK LOGIC: Extract agentId from the mock token structure: session_USERID_TIMESTAMP
    // This logic relies on the agentToken structure established in other files (e.g., bet/route.js)
    const agentId = agentToken.split('_')[1]; 
    
    if (!agentId) {
        return { authorized: false, message: "Invalid agent token structure." };
    }
    
    // Fetch the agent's details to get the phone number
    const referringAgent = await Agent.findById(agentId).select('phone');
    if (!referringAgent) {
        return { authorized: false, message: "Authorization failed. Agent not found." };
    }
    
    return { authorized: true, agentPhone: referringAgent.phone };
}

export async function GET(request) {
  try {
    await dbConnect();

    // 1. Agent Authorization Check
    const authResult = await getAgentPhoneFromToken();
    if (!authResult.authorized) {
        // If not authorized as an agent, deny access
        return NextResponse.json(
            { message: authResult.message || "Agent session required to access user list." }, 
            { status: 401 }
        );
    }
    const agentPhone = authResult.agentPhone;

    // Get the phone parameter from the URL
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');
    
    // 2. Build the filter based on agent's referral
    let filter = {
      // PRIMARY FILTER: Only show users referred by the current agent
      refer_by: agentPhone
    };
    
    if (phone) {
      // SECONDARY FILTER: Narrow down by specific phone number (which must still be referred by the agent)
      filter.phone = phone;
    }
    
    // 3. Fetch users based on the combined filter
    const users = await User.find(filter);
    
    return NextResponse.json({
      success: true,
      data: users,
      count: users.length,
      message: `Successfully fetched ${users.length} referred users for agent ${agentPhone}`
    });
    
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch users',
        error: error.message
      },
      { status: 500 }
    );
  }
}