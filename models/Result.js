import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    gameId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: true,
    },
    gameName: {
      type: String,
      required: true,
    },
    roundId: {
      type: String,
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    result: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    timeSlot: {
      type: Number,
      required: true,
    },
    isOpen: {
      type: Boolean,
      default: false,
    },
    addedBy: {
      type: String,
      default: "admin",
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index to ensure unique results per game, round, and date
resultSchema.index({ gameId: 1, roundId: 1, date: 1 }, { unique: true });

// Index for efficient querying by date and game
resultSchema.index({ date: 1, gameId: 1 });

const Result = mongoose.models.Result || mongoose.model("Result", resultSchema);

export default Result;
