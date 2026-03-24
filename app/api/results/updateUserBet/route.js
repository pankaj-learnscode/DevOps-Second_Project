// import { NextResponse } from "next/server";
// import dbConnect from "@/lib/dbConnect";
// import User from "@/models/User";
// import Bet from "@/models/Bet";
// import Game from "@/models/Game";
// import Transaction from "@/models/Transactions";

// export async function PUT(req) {
//   try {
//     await dbConnect();
//     const body = await req.json();
//     const { userId, betId, result, gameId } = body;

//     // Validate required fields
//     if (!userId || !betId || !result) {
//       return NextResponse.json(
//         { message: "userId, betId, and result are required" },
//         { status: 400 }
//       );
//     }

//     const user = await User.findById(userId);
//     const bet = await Bet.findById(betId);
//     const game = await Game.findById(gameId);

//     if (!user || !bet || !game) {
//       return NextResponse.json(
//         { message: "User, bet, or game not found" },
//         { status: 404 }
//       );
//     }

//     // Additional validation: ensure the bet belongs to the specified game
//     if (gameId && bet.gameId.toString() !== gameId.toString()) {
//       return NextResponse.json(
//         { message: "Bet does not belong to the specified game" },
//         { status: 400 }
//       );
//     }

//     // Date validation removed to allow updating results for bets from any date

//     console.log(
//       `Processing ${bet.betType} bet: ${bet.betnumber} vs result: ${result} for game: ${bet.gameName}`
//     );

//     // Check if bet has already been processed (not pending)
//     if (bet.status !== "pending") {
//       console.log(
//         `Bet ${bet._id} already processed with status: ${bet.status}. Skipping.`
//       );
//       return NextResponse.json(
//         {
//           message: "Bet already processed",
//           betStatus: bet.status,
//           winAmount: bet.winAmount,
//           userWallet: user.wallet,
//         },
//         { status: 200 }
//       );
//     }

//     if (bet.betType === "HARUF") {
//       const resultStr = result.toString();
//       const firstNumber = resultStr[0];
//       const secondNumber = resultStr[1];

//       console.log(
//         `HARUF bet analysis: betnumber=${bet.betnumber}, firstNumber=${firstNumber}, secondNumber=${secondNumber}`
//       );

//       if (bet.betnumber.startsWith("A")) {
//         if (bet.betnumber.endsWith(firstNumber)) {
//           bet.status = "won";
//           bet.winAmount = bet.betAmount * game.harupRate; // Use hardcoded rate for now

//           // Use atomic increment to avoid race conditions when processing multiple bets
//           // Get the previous wallet value before the update
//           const userBeforeUpdate = await User.findByIdAndUpdate(
//             userId,
//             { $inc: { wallet: bet.winAmount } },
//             { new: false } // Return document before update
//           );

//           const previouswallet = userBeforeUpdate.wallet;
//           const newWallet = previouswallet + bet.winAmount;

//           await Transaction.create({
//             phone: user.phone,
//             transactionType: "Game Winnings",
//             previousAmount: previouswallet,
//             latestamount: newWallet,
//             amount: bet.winAmount,
//             status: "completed",
//             game: bet.gameName,
//             type: bet.betType,
//             timeSlot: bet.roundStartTime,
//             number: bet.betnumber.toString(),
//           });

//           // Update local user object for later use
//           user.wallet = newWallet;

//           console.log(
//             `HARUF A bet WON! Win amount: ${bet.winAmount}, New wallet: ${user.wallet}`
//           );
//         } else {
//           bet.status = "lost";
//           console.log(`HARUF A bet LOST`);
//         }
//       } else if (bet.betnumber.startsWith("B")) {
//         if (bet.betnumber.endsWith(secondNumber)) {
//           bet.status = "won";
//           bet.winAmount = bet.betAmount * game.harupRate; // Use hardcoded rate for now

//           // Use atomic increment to avoid race conditions when processing multiple bets
//           // Get the previous wallet value before the update
//           const userBeforeUpdate = await User.findByIdAndUpdate(
//             userId,
//             { $inc: { wallet: bet.winAmount } },
//             { new: false } // Return document before update
//           );

//           const previouswallet = userBeforeUpdate.wallet;
//           const newWallet = previouswallet + bet.winAmount;

//           await Transaction.create({
//             phone: user.phone,
//             transactionType: "Game Winnings",
//             previousAmount: previouswallet,
//             latestamount: newWallet,
//             amount: bet.winAmount,
//             status: "completed",
//             game: bet.gameName,
//             type: bet.betType,
//             timeSlot: bet.roundStartTime,
//             number: bet.betnumber.toString(),
//           });

//           // Update local user object for later use
//           user.wallet = newWallet;

//           console.log(
//             `HARUF B bet WON! Win amount: ${bet.winAmount}, New wallet: ${user.wallet}`
//           );
//         } else {
//           bet.status = "lost";
//           console.log(`HARUF B bet LOST`);
//         }
//       }
//     } else if (bet.betType === "JODI") {
//       if (result === bet.betnumber) {
//         bet.status = "won";
//         bet.winAmount = bet.betAmount * game.singlePattiRate; // Use hardcoded rate for now

//         // Use atomic increment to avoid race conditions when processing multiple bets
//         // Get the previous wallet value before the update
//         const userBeforeUpdate = await User.findByIdAndUpdate(
//           userId,
//           { $inc: { wallet: bet.winAmount } },
//           { new: false } // Return document before update
//         );

//         const previouswallet = userBeforeUpdate.wallet;
//         const newWallet = previouswallet + bet.winAmount;

//         await Transaction.create({
//           phone: user.phone,
//           transactionType: "Game Winnings",
//           previousAmount: previouswallet,
//           latestamount: newWallet,
//           amount: bet.winAmount,
//           status: "completed",
//           game: bet.gameName,
//           type: bet.betType,
//           timeSlot: bet.roundStartTime,
//           number: bet.betnumber.toString(),
//         });

//         // Update local user object for later use
//         user.wallet = newWallet;

//         console.log(
//           `JODI bet WON! Win amount: ${bet.winAmount}, New wallet: ${user.wallet}`
//         );
//       } else {
//         bet.status = "lost";
//         console.log(`JODI bet LOST`);
//       }
//     }

//     // Update the user's embedded betHistory with the same bet data
//     // Match by creation timestamp to ensure we update the correct bet when multiple bets exist
//     const userBetIndex = user.betHistory.findIndex(
//       (userBet) =>
//         userBet.betnumber === bet.betnumber &&
//         userBet.betType === bet.betType &&
//         userBet.betAmount === bet.betAmount &&
//         userBet.gameName === bet.gameName &&
//         Math.abs(
//           new Date(userBet.createdAt).getTime() -
//             new Date(bet.createdAt).getTime()
//         ) < 1000 // Within 1 second
//     );

//     if (userBetIndex !== -1) {
//       // Update the embedded bet with the new status and win amount
//       user.betHistory[userBetIndex].status = bet.status;
//       user.betHistory[userBetIndex].winAmount = bet.winAmount;
//       user.betHistory[userBetIndex].lossAmount = bet.lossAmount;
//       console.log(
//         `Updated embedded bet at index ${userBetIndex} for user ${user.username}`
//       );
//     } else {
//       console.log(
//         `Embedded bet not found for user ${user.username}, bet ${bet._id}`
//       );
//     }

//     // Save the bet document
//     await bet.save();

//     // Update only the betHistory field to avoid overwriting the wallet
//     if (userBetIndex !== -1) {
//       await User.findByIdAndUpdate(userId, {
//         $set: { [`betHistory.${userBetIndex}`]: user.betHistory[userBetIndex] },
//       });
//     }

//     console.log(
//       `Bet ${bet._id} updated successfully. Status: ${bet.status}, Win Amount: ${bet.winAmount}`
//     );

//     return NextResponse.json(
//       {
//         message: "User bet updated successfully",
//         betStatus: bet.status,
//         winAmount: bet.winAmount,
//         userWallet: user.wallet,
//       },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.error("Error updating user bet:", error);
//     return NextResponse.json(
//       { message: "Error updating user bet" },
//       { status: 500 }
//     );
//   }
// }



// New Updated code - Deepak
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Bet from "@/models/Bet";
import Game from "@/models/Game";
import Transaction from "@/models/Transactions";

export async function PUT(req) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await dbConnect();

    const body = await req.json();
    const { userId, betId, result, gameId } = body;

    if (!userId || !betId || !result || !gameId) {
      await session.abortTransaction();
      return NextResponse.json(
        { message: "userId, betId, gameId and result are required" },
        { status: 400 }
      );
    }

    // 🔒 LOCK BET (prevents double processing)
    const bet = await Bet.findOneAndUpdate(
      { _id: betId, status: "pending" },
      { status: "processing" },
      { new: true, session }
    );

    if (!bet) {
      await session.abortTransaction();
      return NextResponse.json(
        { message: "Bet already processed or not found" },
        { status: 200 }
      );
    }

    const user = await User.findById(userId).session(session);
    const game = await Game.findById(gameId).session(session);

    if (!user || !game) {
      await session.abortTransaction();
      return NextResponse.json(
        { message: "User or Game not found" },
        { status: 404 }
      );
    }

    if (bet.gameId.toString() !== gameId.toString()) {
      await session.abortTransaction();
      return NextResponse.json(
        { message: "Bet does not belong to this game" },
        { status: 400 }
      );
    }

    let winAmount = 0;
    let isWin = false;

    // ================= BET LOGIC =================
    if (bet.betType === "HARUF") {
      const resultStr = result.toString();

      if (resultStr.length < 2) {
        await session.abortTransaction();
        return NextResponse.json(
          { message: "Invalid result format" },
          { status: 400 }
        );
      }

      const firstNumber = resultStr[0];
      const secondNumber = resultStr[1];

      if (
        (bet.betnumber.startsWith("A") &&
          bet.betnumber.endsWith(firstNumber)) ||
        (bet.betnumber.startsWith("B") &&
          bet.betnumber.endsWith(secondNumber))
      ) {
        isWin = true;
        winAmount = bet.betAmount * game.harupRate;
      }
    }

    if (bet.betType === "JODI") {
      if (result.toString() === bet.betnumber.toString()) {
        isWin = true;
        winAmount = bet.betAmount * game.singlePattiRate;
      }
    }

    // ================= RESULT APPLY =================
    if (isWin) {
      bet.status = "won";
      bet.winAmount = winAmount;

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $inc: { wallet: winAmount } },
        { new: true, session }
      );

      await Transaction.create(
        [
          {
            phone: updatedUser.phone,
            transactionType: "Game Winnings",
            previousAmount: updatedUser.wallet - winAmount,
            latestamount: updatedUser.wallet,
            amount: winAmount,
            status: "completed",
            game: bet.gameName,
            type: bet.betType,
            timeSlot: bet.roundStartTime,
            number: bet.betnumber.toString(),
          },
        ],
        { session }
      );
    } else {
      bet.status = "lost";
      bet.winAmount = 0;
      bet.lossAmount = bet.betAmount;
    }

    // ================= SAVE BET =================
    await bet.save({ session });

    // ================= UPDATE USER BET HISTORY =================
    await User.updateOne(
      {
        _id: userId,
        "betHistory.betId": bet._id,
      },
      {
        $set: {
          "betHistory.$.status": bet.status,
          "betHistory.$.winAmount": bet.winAmount,
          "betHistory.$.lossAmount": bet.lossAmount,
        },
      },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return NextResponse.json(
      {
        message: "Bet updated successfully",
        betStatus: bet.status,
        winAmount: bet.winAmount,
      },
      { status: 200 }
    );
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Error updating bet:", error);

    return NextResponse.json(
      { message: "Error updating user bet" },
      { status: 500 }
    );
  }
}
