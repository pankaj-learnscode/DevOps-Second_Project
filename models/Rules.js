import mongoose from "mongoose";

const supportSchema = new mongoose.Schema({
    whatsapp: {type: String, default: "123"},
    phone: {type: String, default: "1234"},
    email: {type: String, default: "1234"},
    telegram: {type: String, default: "1234"},
})

const gameRulesSchema = new mongoose.Schema({
    rules: {type: String, default: "123"},
    aboutus: {type: String, default: "123"},
})

const policySchema = new mongoose.Schema({
    policy: {type: String, default: ""},
})

const rulesSchema = new mongoose.Schema({
    gameRules: [gameRulesSchema],
    support: [supportSchema],
    policy: [policySchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
}, {
    timestamps: true // This will automatically handle createdAt and updatedAt
})

const Rules = mongoose.models.Rules || mongoose.model("Rules", rulesSchema);

export default Rules;