import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Transaction from "@/models/Transactions";
// ⭐ Import the Agent model to look up the referring agent's phone
import Agent from "@/models/Agent"; 
// ⭐ Import cookies from next/headers for server-side cookie access
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { action, userId, phone, password, confirmPassword, userStatus, status, deposit, withdrawl } = body;

    // ⭐ 1. Check for Agent Token and determine the referrer/current agent making the action
    let referByPhone = null;
    let agentId = null;
    
    // Access cookies using the next/headers method
    // Access cookies using the next/headers method
const cookieStore = await cookies();
const agentToken = cookieStore.get('agent_token')?.value;

    if (agentToken) {
      // MOCK LOGIC: Extract agentId from the mock token structure: session_USERID_TIMESTAMP
      agentId = agentToken.split('_')[1]; 

      if (agentId) {
        // Fetch the agent's details to get the phone number
        const referringAgent = await Agent.findById(agentId).select('phone');
        if (referringAgent) {
          referByPhone = referringAgent.phone;
        }
      }
    }

    // --- ACTION: CREATE USER ---
    if (action === "create") {
      if (!phone || !password || !confirmPassword) {
        return NextResponse.json({ message: "All fields are required" }, { status: 400 });
      }

      if (password !== confirmPassword) {
        return NextResponse.json({ message: "Passwords do not match" }, { status: 400 });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        phone: phone
      });

      if (existingUser) {
        return NextResponse.json({ message: "User with this phone already exists" }, { status: 400 });
      }

      const resolvedStatus = (userStatus || status) === "inactive" ? "inactive" : "active";

      const newUser = new User({
        phone,
        password,
        confirmPassword,
        userStatus: resolvedStatus,
        // ⭐ Assign the referrer phone if the agent_token was present and valid
        refer_by: referByPhone 
      });

      await newUser.save();
      return NextResponse.json({ message: "User created successfully", refer_by: referByPhone }, { status: 201 });
    }
    // --- End CREATE USER ---

    // --- ACTION: UPDATE USER (Rest of your existing logic) ---
    if (action === "update") {
      if (!userId) {
        return NextResponse.json({ message: "User ID is required" }, { status: 400 });
      }

      // Check if password is being updated
      if (password && password !== confirmPassword) {
        return NextResponse.json({ message: "Passwords do not match" }, { status: 400 });
      }

      // Build update data with only provided fields
      const updateData = {};

      if (phone) updateData.phone = phone;
      if (password) {
        updateData.password = password;
        updateData.confirmPassword = confirmPassword;
      }
      if (body.wallet !== undefined) updateData.wallet = body.wallet;
      if (typeof userStatus !== "undefined") updateData.userStatus = userStatus;
      else if (typeof status !== "undefined") updateData.userStatus = status;

      // Check for duplicates only if updating phone
      if (phone) {
        const existingUser = await User.findOne({
          _id: { $ne: userId },
          phone: phone
        });

        if (existingUser) {
          return NextResponse.json({ message: "User with this phone already exists" }, { status: 400 });
        }
      }

      // Get current wallet balance before any updates
      const userBeforeUpdate = await User.findById(userId).select('wallet');
      const currentWallet = userBeforeUpdate.wallet;

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true }
      );

      if (!updatedUser) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }

      // Handle wallet update transaction
      if(body.wallet !== undefined){
        await Transaction.create({
          phone: updatedUser.phone,
          transactionType: "Wallet Update By Admin",
          previousAmount: currentWallet,
          latestamount: updatedUser.wallet,
          amount: updatedUser.wallet - currentWallet,
          status: "completed",
          game: null,
          type: null,
          timeSlot: null,
          number: null,
        })        
      }

      // Handle deposit transaction (and update User document)
      if(body.deposit !== undefined && body.deposit > 0){
        const depositAmount = body.deposit;

        // ⭐ AGENT LOGIC: Deduct deposit from Agent's wallet if action is done by Agent
        if (referByPhone) {
            const agent = await Agent.findOne({ phone: referByPhone });
            if (agent) {
                const previousAgentWallet = agent.wallet || 0;
                
                // ⭐ INSUFFICIENT BALANCE CHECK
                if (previousAgentWallet < depositAmount) {
                    return NextResponse.json({ message: "Insufficient wallet balance in agent account to fund deposit" }, { status: 400 });
                }
                
                // Deduction proceeds
                const newAgentWallet = previousAgentWallet - depositAmount;

                // Update Agent's wallet
                await Agent.updateOne({ _id: agent._id }, { $set: { wallet: newAgentWallet } });

                // Log Agent Transaction
                await Transaction.create({
                    phone: referByPhone,
                    transactionType: "User Deposit Funding (Deduction)",
                    previousAmount: previousAgentWallet,
                    latestamount: newAgentWallet,
                    amount: -depositAmount, // negative amount for deduction
                    status: "completed",
                    note: `Agent funded deposit of ${depositAmount} to user ${updatedUser.phone}`,
                    // Ensure these are set to null as they are not game-related
                    game: null, type: null, timeSlot: null, number: null,
                });
            }
        }
        
        // User Wallet Update and Transaction (Always done if balance check passed or if admin)
        const previousBalance = updatedUser.wallet;
        updatedUser.wallet += depositAmount; // Add to user's wallet
        
        await Transaction.create({
          phone: updatedUser.phone,
          transactionType: referByPhone ? "Deposit By Agent" : "Deposit By Admin",
          previousAmount: previousBalance,
          latestamount: updatedUser.wallet,
          amount: depositAmount,
          status: "completed",
          game: null,
          type: null,
          timeSlot: null,
          number: null,
        })
        
        await User.updateOne({
          _id: userId
        }, {
          $set: { wallet: updatedUser.wallet }
        })
      }

      // Handle withdrawal transaction (and update User document)
      if(body.withdrawl !== undefined && body.withdrawl > 0){
        const withdrawlAmount = body.withdrawl;

        // ⭐ AGENT LOGIC: Add withdrawal amount to Agent's wallet if action is done by Agent
        // NOTE: No balance check is required here, as the agent is gaining funds.
        if (referByPhone) {
            const agent = await Agent.findOne({ phone: referByPhone });
            if (agent) {
                const previousAgentWallet = agent.wallet || 0;
                
                // Add the withdrawal amount to the agent's wallet
                const newAgentWallet = previousAgentWallet + withdrawlAmount;

                // Update Agent's wallet
                await Agent.updateOne({ _id: agent._id }, { $set: { wallet: newAgentWallet } });

                // Log Agent Transaction
                await Transaction.create({
                    phone: referByPhone,
                    transactionType: "User Withdrawal Gain (Commission/Reimbursement)",
                    previousAmount: previousAgentWallet,
                    latestamount: newAgentWallet,
                    amount: withdrawlAmount,
                    status: "completed",
                    note: `Agent gained ${withdrawlAmount} from user ${updatedUser.phone} withdrawal`,
                    // Ensure these are set to null as they are not game-related
                    game: null, type: null, timeSlot: null, number: null,
                });
            }
        }

        // User Wallet Update and Transaction (Always done)
        const previousBalance = updatedUser.wallet;
        updatedUser.wallet -= withdrawlAmount; // Deduct from user's wallet
        
        await Transaction.create({
          phone: updatedUser.phone,
          transactionType: referByPhone ? "Withdrawl By Agent" : "Withdrawl By Admin",
          previousAmount: previousBalance,
          latestamount: updatedUser.wallet,
          amount: withdrawlAmount,
          status: "completed",
          game: null,
          type: null,
          timeSlot: null,
          number: null,
        })
        
        await User.updateOne({
          _id: userId
        }, {
          $set: { wallet: updatedUser.wallet }
        })
      }

      return NextResponse.json({
        message: "User updated successfully",
        user: {
          id: updatedUser._id,
          phone: updatedUser.phone,
          wallet: updatedUser.wallet,
          status: updatedUser.userStatus,
          userStatus: updatedUser.userStatus
        }
      }, { status: 200 });
    }
    // --- End UPDATE USER ---

    // --- ACTION: LIST USERS ---
    if (action === "loginUsers") {
      const users = await User.find().select('-password -confirmPassword');
      console.log(users);
      return NextResponse.json(users, { status: 200 });
    }
    // --- End LIST USERS ---
    
    // --- ACTION: USER LOGIN ---
    if (action === "login") {
      if (!phone || !password) {
        return NextResponse.json({ message: "Phone number and password are required" }, { status: 400 });
      }

      // Find user with matching phone and password
      const user = await User.findOne({ phone: phone, password: password });
      
      if (!user) {
        return NextResponse.json({ message: "Invalid phone number or password" }, { status: 401 });
      }

      return NextResponse.json({
        message: "Login successful",
        user: {
          id: user._id,
          phone: user.phone
        }
      }, { status: 200 });
    }
    // --- End USER LOGIN ---

    // --- ACTION: DELETE USER ---
    if(action === "delete"){
      const res = await User.deleteOne({_id: userId})

      if(!res.deletedCount || res.deletedCount === 0){
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }

      return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
    }
    // --- End DELETE USER ---

    // Default case - no action specified
    return NextResponse.json({ message: "Invalid action" }, { status: 400 });

  } catch (error) {
    console.error("Error in POST request:", error);
    return NextResponse.json({ 
      message: "Error processing request", 
      error: error.message 
    }, { status: 500 });
  }
}

// --- GET Method (Read/Fetch User(s)) ---
export async function GET(req) {
  try {
    await dbConnect();
    
    // Get the URL and search params
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    
    // ⭐ 1. Check for Agent Token and determine the referrer phone (referByPhone)
    // Access cookies using the next/headers method
const cookieStore = await cookies();
const agentToken = cookieStore.get('agent_token')?.value;
    let referByPhone = null;

    if (agentToken) {
        // MOCK LOGIC: Extract agentId from the mock token structure: session_USERID_TIMESTAMP
        const agentId = agentToken.split('_')[1]; 
        if (agentId) {
            // Fetch the agent's details to get the phone number
            const referringAgent = await Agent.findById(agentId).select('phone');
            if (referringAgent) {
                referByPhone = referringAgent.phone;
            }
        }
    }
    
    // ⭐ 2. Build the MongoDB Filter
    // Filter determines which users are fetched (all, by phone, or by agent referral)
    let filter = {};
    
    // Filter 1: By specific phone number (if requested)
    if (phone) {
        filter.phone = phone;
    }

    // Filter 2: By referring agent's phone (if logged in as agent)
    // This restricts the agent's view to only their referred users, even when searching by phone.
    if (referByPhone) {
        filter.refer_by = referByPhone;
    }
    // If phone is not set and referByPhone is not set, filter remains {} (fetch all users - admin view)

    // ⭐ 3. Execute the Query
    if (phone) {
        // Case A: Fetch specific user (filtered by agent if token exists)
        const user = await User.findOne(filter);
        
        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }
        
        // Return specific user structure
        return NextResponse.json({
            id: user._id,
            phone: user.phone,
            wallet: user.wallet || 0,
            status: user.userStatus,
            userStatus: user.userStatus,
            refer_by: user.refer_by // Include refer_by field
        }, { status: 200 });

    } else {
        // Case B: List multiple users (all users or only agent's referrals)
        // If 'referByPhone' is set, only referred users will be fetched.
        // If 'referByPhone' is null, all users will be fetched (admin view).
        const users = await User.find(filter).select('-confirmPassword');
        const normalizedUsers = users.map((u) => ({
            // Use toObject() for Mongoose documents before spreading
            ...u.toObject(),
            status: u.userStatus,
            userStatus: u.userStatus,
        }));
        return NextResponse.json(normalizedUsers, { status: 200 });
    }

  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ 
      message: "Error fetching users", 
      error: error.message 
    }, { status: 500 });
  }
}