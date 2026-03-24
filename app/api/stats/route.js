import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Bet from "@/models/Bet";
import Game from "@/models/Game";

export async function GET() {
  try {
    await dbConnect();

    // Parallel queries (FAST 🚀)
    const [
      totalUsers,
      totalBets,
      liveGames,
      betStats
    ] = await Promise.all([
      User.countDocuments(),
      Bet.countDocuments(),
      Game.countDocuments({ isActive: true }),
      Bet.aggregate([
        {
          $group: {
            _id: null,
            totalBetAmount: { $sum: "$betAmount" },
            totalWinnings: { $sum: "$winAmount" }
          }
        }
      ])
    ]);

    const totalBetAmount = betStats[0]?.totalBetAmount || 0;
    const totalWinnings = betStats[0]?.totalWinnings || 0;
    const revenue = totalBetAmount - totalWinnings;

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        totalBets,
        liveGames,
        totalBetAmount,
        totalWinnings,
        revenue
      }
    });

  } catch (error) {
    console.error("Stats Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
