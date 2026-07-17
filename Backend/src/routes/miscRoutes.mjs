import express from 'express';
import profileModel from '../models/profileModel.mjs';

const router = express.Router();
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// LinkedIn sync
router.post('/linkedin', async (req, res) => {
    try {
        const { profileUrl } = req.body;
        await delay(1200);
        
        // Save link to profile (scoped to this browser's session)
        profileModel.updateProfile(req.sessionId, {
            linkedinUrl: profileUrl || 'https://linkedin.com/in/jordandev'
        });

        res.json({
            success: true,
            connected: true,
            experienceImported: true
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// LeetCode sync
router.post('/leetcode', async (req, res) => {
    try {
        const { username } = req.body;
        await delay(1500);

        // Update profile (scoped to this browser's session)
        profileModel.updateProfile(req.sessionId, {
            leetcodeUser: username || 'code_master_99'
        });

        res.json({
            success: true,
            username: username || 'code_ninja',
            problemsSolved: 420,
            easy: 150,
            medium: 210,
            hard: 60,
            contestRating: 1842
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
