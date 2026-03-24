import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

export async function POST(req){
    try{
        await dbConnect();
        const {phone , current , newpass , confirm} = await req.json();
        const user = await User.findOne({phone});
        if(!user){
            return NextResponse.json({status:"error", message:"User not found"}, {status:404})
        }
        
        if(user.password !== current){
            return NextResponse.json({status:"error", message:"Current Password is incorrect"} , {status:400})
        }

        if(newpass !== confirm){
            return NextResponse.json({status:"error", message:"Password do not Match"} , {status:400})
        }

        user.password = newpass;
        await user.save();
        return NextResponse.json({status:"success", message:"Password updated successfully"},{status:200})

    }catch(err){
        console.error("Error in changeUserPass route",err)
        return NextResponse.json({status:"error", message:"Error in changeUserPass route"}, {status:500})
    }
}
