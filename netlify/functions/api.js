require('dotenv').config();
const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key_to_prevent_crash');
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

const router = express.Router();

router.post('/generate-futureme', async (req, res) => {
    try {
        const { name, age, goal, struggle, oneYearVision, tone } = req.body;

        if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
            return res.status(400).json({ success: false, message: 'Missing required fields.' });
        }

        const prompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user's future self speaking directly to their current self.

Tone selected by user: ${tone}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical. Do not include markdown formatting or backticks around the JSON. Return pure JSON.`;

        const result = await model.generateContent(prompt);
        let text = result.response.text();
        
        // Clean up markdown block if present
        if (text.startsWith('```json')) {
            text = text.substring(7);
            if (text.endsWith('```')) {
                text = text.substring(0, text.length - 3);
            }
        } else if (text.startsWith('```')) {
            text = text.substring(3);
            if (text.endsWith('```')) {
                text = text.substring(0, text.length - 3);
            }
        }

        const data = JSON.parse(text.trim());

        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Error generating FutureMe:', error);
        res.status(500).json({ success: false, message: 'FutureMe could not respond right now. Try again.' });
    }
});

router.post('/chat-futureme', async (req, res) => {
    try {
        const { userProfile, chatHistory, question } = req.body;

        if (!userProfile || !question) {
            return res.status(400).json({ success: false, message: 'Missing required fields.' });
        }

        const historyText = (chatHistory || []).map(c => `${c.role === 'user' ? 'User' : 'FutureMe'}: ${c.message}`).join('\n');

        const prompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user's question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${userProfile.name}
Age: ${userProfile.age}
Goal: ${userProfile.goal}
Struggle: ${userProfile.struggle}
One-year vision: ${userProfile.oneYearVision}
Tone: ${userProfile.tone}

Recent chat history:
${historyText}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear action. Return plain text only.`;

        const result = await model.generateContent(prompt);
        const reply = result.response.text().trim();

        res.json({
            success: true,
            reply
        });
    } catch (error) {
        console.error('Error chatting with FutureMe:', error);
        res.status(500).json({ success: false, message: 'FutureMe could not respond right now. Try again.' });
    }
});

// Mount the router on both the Netlify path and standard API path
app.use('/api', router);
app.use('/.netlify/functions/api', router);

// Export for Netlify serverless execution
module.exports.handler = serverless(app);
