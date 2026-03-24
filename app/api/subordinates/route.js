import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
// import Agent from "@/models/Agent"; // Agent model import is no longer strictly needed for this file

/**
 * @route GET /api/subordinates
 * @description Fetches the list of users (subordinates) referred by a specific agent phone number.
 * @access Private (Agent Panel)
 * @queryparam phone The phone number of the Agent whose subordinates are being requested.
 */
export async function GET(req) {
    try {
        await dbConnect();

        // 1. Get the agent's phone number from the query parameters
        const { searchParams } = new URL(req.url);
        // The front-end request uses 'phone' as the query parameter name
        const referByPhone = searchParams.get('phone');

        if (!referByPhone) {
            return NextResponse.json({ message: "Agent phone number is required" }, { status: 400 });
        }
        
        // **NOTE:** The previous step (Agent.findById to get phone) is removed
        // because the phone number is provided directly as 'referByPhone'.

        // 2. Find all users where the 'refer_by' field matches the Agent's phone number
        const subordinates = await User.find({
            refer_by: referByPhone
        }).select('_id phone wallet'); // Select only necessary fields

        // 3. Map and normalize the data structure for the front-end
        const normalizedSubordinates = subordinates.map(user => ({
            id: user._id,
            name: user.phone, // Assuming phone number serves as the username/name
            phone: user.phone,
            balance: user.wallet || 0,
        }));

        // 4. Return the list of subordinates
        return NextResponse.json({
            message: "Subordinate users fetched successfully",
            subordinates: normalizedSubordinates
        }, { status: 200 });

    } catch (error) {
        console.error("Error fetching subordinate users:", error);
        return NextResponse.json({ 
            message: "Internal Server Error", 
            error: error.message 
        }, { status: 500 });
    }
}