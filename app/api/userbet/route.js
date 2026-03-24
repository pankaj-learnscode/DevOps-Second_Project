import {NextResponse} from "next/server";
import dbConnect from "@/lib/dbConnect";
import Bet from "@/models/Bet";
import User from "@/models/User";
import Transaction from "@/models/Transactions";

export async function POST(req){

    await dbConnect();

    const {userId, userPhone, gameId, gameName, roundId, roundStartTime, roundEndTime, betnumber, betType, betAmount} = await req.json();

    if(!userId || !userPhone || !gameId || !gameName || !roundId || !roundStartTime || !roundEndTime || !betType || !betAmount){
        return NextResponse.json({message:"All fields are required"},{status:400});
    }
    
    // Special validation for betnumber - it can be 0 for HARUF bets
    if(betnumber === undefined || betnumber === null || betnumber === ''){
        return NextResponse.json({message:"Bet number is required"},{status:400});
    }
    
    // Validate betAmount is a valid number
    if(isNaN(betAmount) || betAmount <= 0){
        return NextResponse.json({message:"Invalid bet amount"},{status:400});
    }

    try{     
        console.log('Received bet data:', {userId, userPhone, gameId, gameName, roundId, roundStartTime, roundEndTime, betnumber, betType, betAmount});
        
        const user = await User.findById(userId);
        if(!user){
            console.log('User not found for ID:', userId);
            return NextResponse.json({message:"User not found"},{status:404});
        }
        
        console.log('User found:', {id: user._id, phone: user.phone});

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

        console.log('Bet data prepared:', betData);
        
        // Push bet to user's betHistory array
        user.betHistory.push(betData);
        console.log('Bet added to user history');
        
        // Save the updated user document
        await user.save();
        console.log('User document saved');
        
        // Also create a separate bet document in the Bet collection
        const bet = new Bet(betData);
        await bet.save();
        console.log('Bet document saved to Bet collection');
        
        // Update user wallet (deduct bet amount)
        const previouswallet = user.wallet
        user.wallet -= betAmount;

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

        await user.save();
        console.log('User wallet updated:', user.wallet);
        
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
        const phone = searchParams.get("phone"); // optional
        const gameId = searchParams.get("gameId"); // optional
        const roundId = searchParams.get("roundId"); // optional
    
        // Build filter based on provided parameters
        let filter = {};
        if (phone) filter.userPhone = phone;
        if (gameId) filter.gameId = gameId;
        if (roundId) filter.roundId = roundId;
    
        console.log('Bet filter:', filter);
        
        const bethistory = await Bet.find(filter).sort({ createdAt: -1 });
        console.log(`Found ${bethistory.length} bets with filter:`, filter);
        
        return NextResponse.json({
            message:"Bet history fetched successfully", 
            success: true,
            bets: bethistory
        }, {status: 200});
    } catch (error) {
        console.error("Error fetching bet history:", error);
        return NextResponse.json({message:"Error fetching bet history"}, {status: 500});
    }
}

