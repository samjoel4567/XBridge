import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { PORT, FRONTEND_ORIGIN } from './config/config.mjs';
import { sessionMiddleware } from './middleware/sessionMiddleware.mjs';
import profileRoutes from './routes/profileRoutes.mjs';
import githubRoutes from './routes/githubRoutes.mjs';
import resumeRoutes from './routes/resumeRoutes.mjs';
import chatRoutes from './routes/chatRoutes.mjs';
import miscRoutes from './routes/miscRoutes.mjs';

const app = express();

// Security headers
app.use(helmet());

// Cookies must be allowed cross-origin (frontend runs on a different port
// during dev) for per-user session isolation to work, so CORS is locked to
// a single known origin rather than left wide open to "*".
app.use(cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
}));

// Standard middleware (with sane payload size limits to reduce DoS surface)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// Assigns/reads a per-browser session id so concurrent users don't share
// the same profile/resume/chat data.
app.use(sessionMiddleware);

// Logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Basic rate limiting on the routes that call the paid Gemini API / accept
// file uploads, to reduce abuse and runaway API costs.
const aiRouteLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Please try again later.' },
});
app.use('/api/chat', aiRouteLimiter);
app.use('/api/resume', aiRouteLimiter);

// Routing
app.use('/api/profile', profileRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api', miscRoutes); // binds /api/linkedin and /api/leetcode

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({ success: false, error: 'Endpoint not found.' });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error("Global express error:", err);
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal Server Error'
    });
});

app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(` XBridge Backend Server is active on port: ${PORT}`);
    console.log(` Environment: Production Ready`);
    console.log(`=========================================`);
});
