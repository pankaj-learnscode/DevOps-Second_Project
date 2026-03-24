import mongoose from "mongoose";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Transaction from "@/models/Transactions";

export async function GET(req){
    try{
        await dbConnect();
        
        // Get phone query parameter if provided
        const { searchParams } = new URL(req.url);
        const phone = searchParams.get('phone');
        
        // Build filter based on phone parameter
        const filter = phone ? { phone } : {};
        
        const response = await Transaction.find(filter).sort({ createdAt: -1 });
        
        return NextResponse.json({
            response,
            success: true,
        }, {status: 200})
    }catch(error){
        console.log("There is something wrong when fetching transactions",error);
        return NextResponse.json({message:"Internal Server Error"},{status:500});
    }
}