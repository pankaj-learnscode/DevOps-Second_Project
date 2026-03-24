import {NextResponse} from "next/server";
import dbConnect from "@/lib/dbConnect";
import Rules from "@/models/Rules";

export async function GET(req) {
    try {
        await dbConnect();
        const rules = await Rules.findOne({});
        
        if (!rules) {
            return NextResponse.json({message: "No rules data found"}, {status: 404});
        }
        
        // Extract support data from the rules document
        const supportData = rules.support && rules.support.length > 0 ? rules.support[0] : {
            whatsapp: '',
            phone: '',
            email: '',
            telegram: ''
        };
        
        // Extract game rules data from the rules document
        const gameRulesData = rules.gameRules && rules.gameRules.length > 0 ? rules.gameRules[0] : {
            rules: '',
            aboutus: ''
        };

        const policyData = rules.policy && rules.policy.length > 0 ? rules.policy[0] : {
            policy: ''
        };
        
        return NextResponse.json({
            message: "Data retrieved successfully",
            support: supportData,
            gameRules: gameRulesData,
            policy: policyData
        }, {status: 200});
    } catch (error) {
        console.error('Error fetching support data:', error);
        return NextResponse.json({message: "Error fetching support data"}, {status: 500});
    }
}

export async function POST(req) {

    try {
        await dbConnect();
        const requestData = await req.json();
        const {whatsapp, phone, email, telegram, rules, aboutus, policy} = requestData;
        
        // Handle nested policy structure from privacy form
        const policyContent = policy || (requestData.policy && requestData.policy.policy);
        
        // Debug logging
        console.log('Received data:', { whatsapp, phone, email, telegram, rules, aboutus, policy, policyContent });
        console.log('Raw request data:', requestData );
        
        // Find existing rules document or create new if none exists
        let ruleData = await Rules.findOne({});
        
        if (!ruleData) {
            // Create new rules document if none exists
            ruleData = new Rules({
                support: [],
                gameRules: [],
                policy: [],
            });
        }
        
        // Handle support data (whatsapp, phone, email, telegram)
        if (whatsapp !== undefined || phone !== undefined || email !== undefined || telegram !== undefined) {
            if (!ruleData.support) {
                ruleData.support = [];
            }
            
            if (ruleData.support.length === 0) {
                // Add new support entry
                ruleData.support.push({
                    whatsapp: whatsapp || '',
                    phone: phone || '',
                    email: email || '',
                    telegram: telegram || ''
                });
            } else {
                // Update existing support entry
                ruleData.support[0] = {
                    whatsapp: whatsapp !== undefined ? whatsapp : ruleData.support[0].whatsapp,
                    phone: phone !== undefined ? phone : ruleData.support[0].phone,
                    email: email !== undefined ? email : ruleData.support[0].email,
                    telegram: telegram !== undefined ? telegram : ruleData.support[0].telegram
                };
            }
        }
        
        // Handle game rules data (rules, aboutus)
        if (rules !== undefined || aboutus !== undefined) {
            if (!ruleData.gameRules) {
                ruleData.gameRules = [];
            }
            
            if (ruleData.gameRules.length === 0) {
                // Add new game rules entry
                ruleData.gameRules.push({
                    rules: rules || '',
                    aboutus: aboutus || ''
                });
            } else {
                // Update existing game rules entry
                ruleData.gameRules[0] = {
                    rules: rules !== undefined ? rules : ruleData.gameRules[0].rules,
                    aboutus: aboutus !== undefined ? aboutus : ruleData.gameRules[0].aboutus
                };
            }
        }

        // Handle policy data
        console.log('Policy content check:', policyContent, 'Type:', typeof policyContent);

        if (policyContent !== undefined && policyContent !== null && policyContent !== '') {

            console.log('Processing policy data...');

            if (!ruleData.policy) {
                ruleData.policy = [];
            }
            
            if (ruleData.policy.length === 0) {
                // Add new policy entry
                console.log('Adding new policy entry');
                
                ruleData.policy.push({
                    policy: policyContent || ''
                });

            } else {
                // Update existing policy entry
                console.log('Updating existing policy entry');
                ruleData.policy[0] = {
                    policy: policyContent !== undefined ? policyContent : ruleData.policy[0].policy
                };
            }
        } else {
            console.log('No policy content to process');
        }

        console.log('Saving rule data:', ruleData);
        const savedData = await ruleData.save();
        console.log('Data saved successfully:', savedData);
        
        return NextResponse.json({
            message: "Information updated successfully",
            support: ruleData.support && ruleData.support.length > 0 ? ruleData.support[0] : {
                whatsapp: '',
                phone: '',
                email: '',
                telegram: ''
            },
            gameRules: ruleData.gameRules && ruleData.gameRules.length > 0 ? ruleData.gameRules[0] : {
                rules: '',
                aboutus: ''
            },
            policy: ruleData.policy && ruleData.policy.length > 0 ? ruleData.policy[0] : {
                policy: ''
            }
        }, {status: 200});
    } catch (error) {
        console.error('Error updating information:', error);
        return NextResponse.json({message: "Error updating information"}, {status: 500});
    }
}