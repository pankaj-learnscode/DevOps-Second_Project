import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import dbConnect from "@/lib/dbConnect";
import Agent from "@/models/Agent"; 
import mongoose from "mongoose";

// --- GET Method (Fetch Agent Details by Token) ---
export async function GET(req) {
  try {
    await dbConnect();
    
    // 1. Retrieve the agent_token from cookies
    const cookieStore = cookies();
    const agentToken = cookieStore.get('agent_token')?.value;

    if (!agentToken) {
      return NextResponse.json(
        { message: "Authorization required: agent_token missing" }, 
        { status: 401 }
      );
    }

    // 2. Extract Agent ID from the session token
    // The previous POST route created a token like "session_AGENTID_TIMESTAMP".
    const parts = agentToken.split('_');
    const agentId = parts[1]; 
    
    // Validate the extracted ID
    if (!agentId || !mongoose.Types.ObjectId.isValid(agentId)) {
        return NextResponse.json(
            { message: "Invalid agent session token" }, 
            { status: 401 }
        );
    }

    // 3. Look up the Agent in the database
    // We only select the necessary fields: name and wallet
    const agent = await Agent.findById(agentId).select('name wallet');

    if (!agent) {
      // The token was valid, but the agent was not found (or deleted)
      return NextResponse.json(
        { message: "Agent not found or session expired" }, 
        { status: 404 }
      );
    }

    // 4. Format the response to match the frontend's expectation (an array)
    const responseData = [{
      _id: agent._id,
      name: agent.name,
      wallet: agent.wallet,
    }];

    return NextResponse.json(responseData, { status: 200 });

  } catch (error) {
    console.error("API Error in GET /api/agent:", error);
    return NextResponse.json(
      { message: "Error fetching agent details", error: error.message }, 
      { status: 500 }
    );
  }
}