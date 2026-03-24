import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    phone: { type: String, required: true, trim: true, index: true },
    transactionType: {
        type: String,
        required: true,
        enum: [
            // Standard/Game-Related
            `Game Winnings`,
            `Game Entry Fee`,
            `Referral Bonus`,
            `Bonus Credit`,
            
            // Admin/General Updates
            `Wallet Update By Admin`, 
            `Deposit By Admin`,
            `Withdrawl By Admin`,
            
            // Agent-Related Transactions (Newly Added/Confirmed)
            `User Deposit Funding (Deduction)`, // Agent's wallet deduction
            `Deposit By Agent`,                 // User's wallet gain (funded by agent)
            `User Withdrawal Gain (Commission/Reimbursement)`, // Agent's wallet gain
            `Withdrawl By Agent`,               // User's wallet deduction (processed by agent)
        ]
    },
    amount: { type: Number, required: true },
    previousAmount: { type: Number, required: true },
    latestamount: { type: Number, required: true },
    status: { type: String, default: 'completed', enum: ['pending', 'completed', 'failed'] },
    game: { type: String, required: false, default: null },
    type: { type: String, required: false, default: null },
    timeSlot: { type: String, required: false, default: null },
    number: { type: String, required: false, default: null },
    note: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
}, {
    timestamps: true 
});

const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", transactionSchema);

export default Transaction;