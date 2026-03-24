import mongoose from "mongoose";

const roundSchema = new mongoose.Schema({
  id: { type: String, required: true },
  roundNumber: { type: Number, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  result: { type: String, default: '' },
  isOpen: { type: Boolean, default: false },
  resultAdded: { type: Boolean, default: false },
  resultTimestamp: { type: Date, default: null }
}, { _id: false });

const roundSettingSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  duration: { type: Number, required: true },
  rounds: [roundSchema]
}, { _id: false });

const gameSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  singlePattiRate: { type: String, required: true },
  harupRate: { type: String, required: true },
  openingTime: { type: String, required: true },
  closingTime: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  roundSettings: [roundSettingSchema],
  createdBy: { type: String, default: 'admin' },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

const Game = mongoose.models.Game || mongoose.model("Game", gameSchema);

export default Game;
