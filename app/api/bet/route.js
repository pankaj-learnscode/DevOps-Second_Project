import {NextResponse} from "next/server";
import dbConnect from "@/lib/dbConnect";
import Bet from "@/models/Bet";
import User from "@/models/User";
import Transaction from "@/models/Transactions";
import Agent from "@/models/Agent"; // Necessary for agent authorization
import { cookies } from "next/headers"; // Necessary for accessing cookies on the server

// Helper function to extract agent phone from token and verify authorization
async function getAgentPhoneFromToken() {
    const cookieStore = cookies();
    const agentToken = cookieStore.get('agent_token')?.value;

    if (!agentToken) {
        // If agent_token is missing, return unauthorized status but proceed 
        // in GET to allow public access as requested.
        return { authorized: false, message: "Authentication failed. Agent session required." };
    }

    // MOCK LOGIC: Extract agentId from the mock token structure: session_USERID_TIMESTAMP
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

export async function POST(req){

    await dbConnect();

    const {userId, userPhone, gameId, gameName, roundId, roundStartTime, roundEndTime, betnumber, betType, betAmount} = await req.json();

    if(!userId || !userPhone || !gameId || !gameName || !roundId || !roundStartTime || !roundEndTime || !betType || !betAmount){
        return NextResponse.json({message:"All fields are required"},{status:400});
    }
    
    // Validation checks
    if(betnumber === undefined || betnumber === null || betnumber === ''){
        return NextResponse.json({message:"Bet number is required"},{status:400});
    }
    
    if(isNaN(betAmount) || betAmount <= 0){
        return NextResponse.json({message:"Invalid bet amount"},{status:400});
    }

    try{ 
        // -------------------------------------------------------------
        // 1. AGENT AUTHENTICATION AND AUTHORIZATION CHECK 
        // -------------------------------------------------------------
        const authResult = await getAgentPhoneFromToken();
        if (!authResult.authorized) {
            return NextResponse.json({ message: authResult.message }, { status: 401 });
        }
        const agentPhone = authResult.agentPhone;
        console.log(`Bet request initiated by Agent: ${agentPhone}`);
        // -------------------------------------------------------------

        // -------------------------------------------------------------
        // 2. USER EXISTENCE AND REFERRAL VERIFICATION
        // -------------------------------------------------------------
        const user = await User.findById(userId);
        if(!user){
            console.log('User not found for ID:', userId);
            return NextResponse.json({message:"User not found"},{status:404});
        }
        
        // Ensure the User being bet for is linked to the current Agent
        if (user.refer_by !== agentPhone) {
            console.log(`Access denied: User ${user.phone} is referred by ${user.refer_by}, not current agent ${agentPhone}`);
            return NextResponse.json({ 
                message: "Access denied. You can only place bets for your referred users." 
            }, { status: 403 });
        }
        // -------------------------------------------------------------
        
        // Check if user has sufficient balance
        if(user.wallet < betAmount){
            console.log('Insufficient balance:', {userWallet: user.wallet, betAmount});
            return NextResponse.json({message:"Insufficient balance"},{status:400});
        }

        const betData = {
            userId: user._id,
            userPhone: user.phone,
            gameId,
            gameName,
            roundId,
            roundStartTime,
            roundEndTime,
            betnumber,
            betType,
            betAmount,
            status: "pending",
            winAmount: 0,
            lossAmount: 0,
            createdAt: new Date(),
        }
        console.log("betData", betData.betAmount);
        
        // Deduct balance
        const previouswallet = user.wallet
        user.wallet -= betAmount;
        
        // Push bet to user's betHistory array
        user.betHistory.push(betData);
        
        // Save the updated user document (including history and new wallet balance)
        await user.save();

        // Also create a separate bet document in the Bet collection
        const bet = new Bet(betData);
        await bet.save();
        
        // Create Transaction record
        await Transaction.create({
            phone: user.phone,
            transactionType: `Game Entry Fee`,
            previousAmount: previouswallet,
            latestamount: user.wallet,
            amount: betAmount,
            status: 'completed',
            game: gameName,
            type: betType,
            timeSlot: roundStartTime,
            number: betnumber.toString(),
        })
        
        return NextResponse.json({
            message: "Bet placed successfully",
            bet: betData,
            userWallet: user.wallet,
        }, { status: 201 });
        
    } catch(error) {
        console.error("Error creating bet:", error);
        return NextResponse.json({message:"Error creating bet"}, {status: 500});
    }
}

export async function GET(req){
    try {
        await dbConnect();
        
        const { searchParams } = new URL(req.url);
        const phone = searchParams.get("phone"); // optional filter for specific user phone
        const gameId = searchParams.get("gameId"); // optional
        const roundId = searchParams.get("roundId"); // optional

        const authResult = await getAgentPhoneFromToken();
        
        // -------------------------------------------------------------
        // SECURITY LOGIC: Determine the filter based on authentication status
        // -------------------------------------------------------------
        let filter = {};
        
        if (authResult.authorized) {
            // CASE 1: AGENT IS AUTHENTICATED -> RESTRICT TO REFERRED USERS
            const agentPhone = authResult.agentPhone;

            // Find all users who are referred by the current agent
            const referredUsers = await User.find({ refer_by: agentPhone }).select('phone');
            const referredPhones = referredUsers.map(user => user.phone);
            
            if (referredPhones.length === 0) {
                // If the agent has no referred users, return an empty list
                return NextResponse.json({
                    message:"No bet history found for your referred users.", 
                    success: true,
                    bets: []
                }, {status: 200});
            }
            
            // Set the primary filter to include only referred users
            filter.userPhone = { $in: referredPhones };

            // Apply specific phone filter, but verify it belongs to the referred list
            if (phone) {
                if (!referredPhones.includes(phone)) {
                     return NextResponse.json({ 
                         message: "Access denied. The specified phone number is not a referred user." 
                     }, { status: 403 });
                }
                filter.userPhone = phone; // Override with the single phone number
            }

            console.log('Bet history filter (restricted by agent):', filter);

        } else {
            // CASE 2: AGENT IS UNAUTHORIZED (agent_token missing/invalid)
            // IMPLEMENTATION AS REQUESTED: Show all bet history data (UNSECURED/PUBLIC ACCESS).
            console.log('Bet history access is public: Agent token not found. Showing all data.');
            
            // If a phone filter is provided, apply it to the public query.
            if (phone) {
                filter.userPhone = phone;
            }
        }
        
        // Apply remaining general filters (applies to both authorized and unauthorized cases)
        if (gameId) filter.gameId = gameId;
        if (roundId) filter.roundId = roundId;
        
        // -------------------------------------------------------------
        // 3. FETCH BET HISTORY (EITHER RESTRICTED OR PUBLIC)
        // -------------------------------------------------------------
        const bethistory = await Bet.find(filter).sort({ createdAt: -1 });
        
        return NextResponse.json({
            message: authResult.authorized ? "Bet history fetched successfully (restricted to referred users)" : "Public bet history fetched successfully", 
            success: true,
            bets: bethistory
        }, {status: 200});
    } catch (error) {
        console.error("Error fetching bet history:", error);
        return NextResponse.json({message:"Error fetching bet history"}, {status: 500});
    }
}

// export async function GET(req) {
//   try {
//     await dbConnect();

//     const { searchParams } = new URL(req.url);

//     // Filters
//     const phone = searchParams.get("phone");
//     const gameId = searchParams.get("gameId");
//     const roundId = searchParams.get("roundId");

//     // Pagination (DEFAULTS)
//     const page = parseInt(searchParams.get("page")) || 1;
//     const limit = parseInt(searchParams.get("limit")) || 20;
//     const skip = (page - 1) * limit;

//     const authResult = await getAgentPhoneFromToken();

//     let filter = {};

//     // ---------------- SECURITY LOGIC ----------------
//     if (authResult.authorized) {
//       const agentPhone = authResult.agentPhone;

//       const referredUsers = await User.find({ refer_by: agentPhone }).select("phone");
//       const referredPhones = referredUsers.map(u => u.phone);

//       if (referredPhones.length === 0) {
//         return NextResponse.json({
//           success: true,
//           message: "No bet history found for your referred users.",
//           bets: [],
//           pagination: {
//             page,
//             limit,
//             totalRecords: 0,
//             totalPages: 0,
//           },
//         });
//       }

//       filter.userPhone = { $in: referredPhones };

//       if (phone) {
//         if (!referredPhones.includes(phone)) {
//           return NextResponse.json(
//             { message: "Access denied. Phone not referred by you." },
//             { status: 403 }
//           );
//         }
//         filter.userPhone = phone;
//       }
//     } else {
//       // PUBLIC ACCESS
//       if (phone) filter.userPhone = phone;
//     }

//     // Additional filters
//     if (gameId) filter.gameId = gameId;
//     if (roundId) filter.roundId = roundId;

//     // ---------------- PAGINATED QUERY ----------------
//     const [bets, totalRecords] = await Promise.all([
//       Bet.find(filter)
//         .sort({ createdAt: -1 })
//         .skip(skip)
//         .limit(limit)
//         .lean(),

//       Bet.countDocuments(filter),
//     ]);

//     const totalPages = Math.ceil(totalRecords / limit);

//     return NextResponse.json({
//       success: true,
//       message: authResult.authorized
//         ? "Bet history fetched successfully (restricted)"
//         : "Public bet history fetched successfully",
//       bets,
//       pagination: {
//         page,
//         limit,
//         totalRecords,
//         totalPages,
//         hasNextPage: page < totalPages,
//         hasPrevPage: page > 1,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching bet history:", error);
//     return NextResponse.json(
//       { success: false, message: "Error fetching bet history" },
//       { status: 500 }
//     );
//   }
// }
