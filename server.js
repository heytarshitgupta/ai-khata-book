// const express = require('express');
// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const cors = require('cors');
// require('dotenv').config();

// const app = express();
// app.use(cors());
// app.use(express.json());


// // Initialize Supabase
// const SB_URL = process.env.SUPABASE_URL; 
// const SB_KEY = process.env.SUPABASE_ANON_KEY;
// const supabase = createClient(SB_URL, SB_KEY);

// // Your Gemini API Key
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// app.post('/process-voice', async (req, res) => {
//     const { text } = req.body;
//     console.log("Processing Speech:", text);

//     try {
//         // const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
//         // const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
//         const model = genAI.getGenerativeModel({ 
//         model: "gemini-2.5-flash-lite",
//         generationConfig: {
//             thinkingConfig: {includeThoughts: false,thinkingBudget: 0 },// Use thinkingBudget for 2.5 models. 0 = fastest (no thinking)
//             temperature: 0.1,    // Keep it low for faster, focused answers
//         maxOutputTokens: 100 // Short answers are generated faster
//         }
//     });
//         // Stricter prompt to force the correct JSON structure
//         const prompt = `Extract info from: "${text}". 
// Return ONLY valid JSON in this format: 
// {
//   "intent": "create" or "update",
//   "customer_name": "name", 
//   "amount": number, 
//   "type": "Udhaar" or "Paid"
// }

// Logic Rules:
// 1. If the user mentions correcting, changing, or updating (e.g., 'badal de', 'update', 'theek kar', 'galat ho gaya'), set intent to "update".
// 2. Otherwise, set intent to "create".
// 3. For 'type': 'de de'/'udhaar' -> Udhaar. 'pay'/'ditte'/'nakkad' -> Paid.`;
        

//         const result = await model.generateContent(prompt);
//         const response = await result.response;
//         let aiText = response.text().trim();

//         // Smart Extraction: Finds the { } even if Gemini adds backticks or text
//         const jsonStart = aiText.indexOf('{');
//         const jsonEnd = aiText.lastIndexOf('}') + 1;
        
//         if (jsonStart !== -1 && jsonEnd > jsonStart) {
//             const finalJson = aiText.substring(jsonStart, jsonEnd);
//             console.log("Verified JSON:", finalJson);
//             res.json(JSON.parse(finalJson));
//         } else {
//             throw new Error("No JSON found in AI response");
//         }
//     } catch (error) {
//         console.error("Parse/AI Error:", error.message);
//         res.status(500).json({ error: "AI failed to format data" });
//     }
// });

// app.listen(3001, () => console.log('Brain server running on port 3001'));





const express = require('express');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const path = require('path'); // Added for file path handling
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. HOST YOUR FRONTEND
// This allows ngrok to serve index1.html and other files in your project folder
app.use(express.static(__dirname)); 

// 2. DEFAULT ROUTE
// This fixes "Cannot GET /" by sending your HTML file when the link is opened
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize Supabase
const supabase = createClient(
    process.env.SUPABASE_URL, 
    process.env.SUPABASE_ANON_KEY
);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/process-voice', async (req, res) => {
    const { text } = req.body;
    console.log("Processing Speech:", text);

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `Extract info from: "${text}". 
        Return ONLY valid JSON: 
        {"customer_name": "name", "amount": number, "type": "Udhaar" or "Paid"}. 
        Rules: 'de de'/'udhaar' -> Udhaar. 'pay'/'ditte' -> Paid.`;

        const result = await model.generateContent(prompt);
        const aiResponse = result.response.text().trim();
        const jsonMatch = aiResponse.match(/\{.*\}/s);
        const data = JSON.parse(jsonMatch[0]);

        // Just perform a clean insert every time
        const { error } = await supabase
            .from('transactions')
            .insert([{ 
                customer_name: data.customer_name, 
                amount: data.amount, 
                type: data.type || 'Udhaar', 
                raw_text: text 
            }]);
        
        if (error) throw error;
        res.json({ ...data, message: "Transaction saved!" });

    } catch (error) {
        console.error("Server Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});
app.listen(3001, () => console.log('Brain server running on port 3001'));