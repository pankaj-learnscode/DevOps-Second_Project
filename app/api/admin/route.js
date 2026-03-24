import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin"; // Used for Admin-specific operations
import Agent from "@/models/Agent"; // Used for Agent login and data

// --- POST Method (Login Agent/Admin, Create Admin, Update Admin) ---
export async function POST(req) {
  try {
    await dbConnect();

    const body = await req.json();
    const { phone, password, username, action, userId } = body; 



    // =========================================================
    // AGENT LOGIN ACTION (Retrieving Permissions for Session)
    // =========================================================
    if (action === 'login_agent') {
        if (!phone || !password) {
           return NextResponse.json({ message: "Phone and password are required" }, { status: 400 });
        }

        // Find the agent with matching credentials
        const agent = await Agent.findOne({ phone, password });
  
        if (!agent) {
            return NextResponse.json({ message: "Invalid phone or password" }, { status: 401 });
        }

        // Prepare session data
        const agentSessionData = { 
              id: agent._id, 
              phone: agent.phone,
              userStatus: agent.userStatus,
              type: agent.type,
              permissions: agent.permissions || []
        };

        // Generate token
        const sessionToken = `session_${agent._id}_${Date.now()}`;

        // 🔥 Console logs added here
        console.log("🔍 Agent Session Data:", agentSessionData);
        console.log("🔐 Generated Agent Token:", sessionToken);

        const response = NextResponse.json({ 
              message: "Agent login successful", 
              agent: agentSessionData
        }, { status: 200 });
  
        // Set cookie
        response.cookies.set('agent_token', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 1 week
        path: '/',
      });
  
      return response;
    }

    // =========================================================
    // --- Existing Admin Login/Create/Update Logic (Using 'username') ---

    // Handle Admin login action
    if (action === 'login_admin') {
      if (!username || !password) {
        return NextResponse.json({ message: "Username and password are required" }, { status: 400 });
      }

      const admin = await Admin.findOne({ username, password });
      
      if (!admin) {
        return NextResponse.json({ message: "Invalid username or password" }, { status: 401 });
      }

      return NextResponse.json({ 
        message: "Admin login successful", 
        admin: { id: admin._id, username: admin.username }
      }, { status: 200 });
    }

    // Handle create admin action
    if (action === 'create') {
      if (!username || !password) {
        return NextResponse.json({ message: "Username and password are required" }, { status: 400 });
      }

      const existingAdmin = await Admin.findOne({ username });
      if (existingAdmin) {
        return NextResponse.json({ message: "Admin with this username already exists" }, { status: 409 });
      }

      const newAdmin = new Admin({ username, password });
      const savedAdmin = await newAdmin.save();

      return NextResponse.json({ 
        message: "Admin created successfully", 
        admin: { id: savedAdmin._id, username: savedAdmin.username }
      }, { status: 201 });
    }

    // Handle update admin action
    if (action === 'update') {
      if (!userId || !username || !password) {
        return NextResponse.json({ message: "UserId, Username, and password are required for update" }, { status: 400 });
      }

      const updatedAdmin = await Admin.findByIdAndUpdate(
        userId, 
        { username, password },
        { new: true, runValidators: true }
      );
    if (!updatedAdmin) {
      return NextResponse.json({ message: "Admin not found" }, { status: 404 });
      }

      return NextResponse.json({ 
        message: "Admin updated successfully", 
        updatedAdmin 
      }, { status: 200 });

    }

    // Default response if action is missing or invalid
    return NextResponse.json({ message: "Invalid or missing action" }, { status: 400 });

  } catch (error) {
    console.error("API Error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ message: 'A user with this detail already exists.' }, { status: 409 });
    }
    return NextResponse.json({ message: "Error processing request", error: error.message }, { status: 500 });
  }
}

// --- GET Method (Read/Fetch All Admins) ---
export async function GET(req) {
  try {
    await dbConnect();
//  const admins = await Admin.find().select('-password');
    const admins = await Admin.find();
    return NextResponse.json(admins, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error fetching admins", error: error.message }, { status: 500 });
  }
}