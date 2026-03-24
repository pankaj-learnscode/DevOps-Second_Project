// models/User.js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    transactionType: { type: String, required: true , enum: [`Game Winnings` , `Game Entry Fee` , `Referral Bonus`,`Bonus Credit`, `Wallet Update By Admin` , `Deposit By Admin` , `Withdrawl By Admin`  ] },
    amount: { type: Number, required: false },
    previousAmount: { type: Number, required: false },
    latestamount: { type: Number, required: false },
    status: { type: String, default: 'completed', enum: ['pending', 'completed', 'failed'] },
    createdAt: { type: Date, default: Date.now },
})

const betSchema = new mongoose.Schema({
  gameName: { type: String, required: true },
  betnumber: { type: String, required: true },
  betType: { type: String, required: true, enum: ['JODI', 'HARUF'] },
  betAmount: { type: Number, required: true },
  status: { type: String, default: 'pending', enum: ['pending', 'won', 'lost', 'cancelled'] },
  winAmount: { type: Number, default: 0 },
  lossAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

const userSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  password: { type: String, required: true },
  wallet: { type: Number, default: 0 },
  // ⭐ NEW FIELD ADDED HERE
  refer_by: { type: String, default: null },
  betHistory: [betSchema],
  transactionsHistory: [transactionSchema],
  userStatus: { type: String, default: "active" , enum: ['active','inactive'] },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;