import { chatWithMentor } from '../services/geminiService.mjs';
import profileModel from '../models/profileModel.mjs';

export async function handleChat(req, res) {
    try {
        const { message } = req.body;
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ success: false, error: "Message is required." });
        }
        if (message.length > 4000) {
            return res.status(400).json({ success: false, error: "Message is too long." });
        }

        const profileContext = profileModel.getProfile(req.sessionId);
        console.log(`Received chat message: "${message}"`);

        const aiResponse = await chatWithMentor(message, profileContext);
        console.log("AI Mentor response generated.");

        res.json({
            success: true,
            response: aiResponse
        });
    } catch (error) {
        console.error("Error in chat controller:", error);
        res.status(500).json({ success: false, error: error.message });
    }
}
