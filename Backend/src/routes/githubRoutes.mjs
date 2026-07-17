import express from 'express';
import { fetchGitHubAnalytics } from '../services/githubService.mjs';
import profileModel from '../models/profileModel.mjs';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ success: false, error: 'URL is required' });
        }
        
        const analytics = await fetchGitHubAnalytics(url);
        
        // Update profile in-memory (scoped to this browser's session)
        profileModel.updateProfile(req.sessionId, {
            githubUrl: url,
            githubData: analytics
        });

        res.json({
            success: true,
            username: analytics.username,
            repositoriesCount: analytics.publicRepos,
            languages: analytics.languages,
            githubData: analytics
        });
    } catch (error) {
        console.error("GitHub route error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
