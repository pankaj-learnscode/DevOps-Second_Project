import mongoose from "mongoose";

const betSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  // userName: { type: String, required: true },
  // userEmail: { type: String, required: true },
  userPhone: { type: String, required: true },
  gameId: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true },
  gameName: { type: String, required: true },
  betnumber: { type: String, required: true },
  roundId: { type: String, required: true },
  roundStartTime: { type: String, required: true },
  roundEndTime: { type: String, required: true },
  betType: { type: String, required: true, enum: ['JODI', 'HARUF'] },
  betAmount: { type: Number, required: true },
  status: { type: String, default: 'pending', enum: ['pending', 'won', 'lost', 'cancelled'] },
  winAmount: { type: Number, default: 0 },
  lossAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

const Bet = mongoose.models.Bet || mongoose.model("Bet", betSchema);

export default Bet;
