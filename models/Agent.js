import mongoose from 'mongoose';

// Ensure Mongoose uses the global Promise library
mongoose.Promise = global.Promise;

// Define the Agent Schema
const AgentSchema = new mongoose.Schema({
    // Identifier/Login field
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        trim: true,
    },

    // Hashed Password
    password: {
        type: String,
        required: [true, 'Password is required'],
    },

    // NEW FIELD -> type
    type: {
        type: String,
        default: "agent",   // 👈 default value
        enum: ["agent", "admin", "superadmin"], // optional but recommended
    },

    // User status (active, inactive, suspended)
    userStatus: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active',
    },

    // Permissions assigned to agent
    permissions: {
        type: [String],
        default: [],
    },

    // Wallet balance
    wallet: {
        type: Number,
        default: 0,
    },

}, {
    timestamps: true,
});

// Prevent model overwrite
const Agent = mongoose.models.Agent || mongoose.model('Agent', AgentSchema);

export default Agent;