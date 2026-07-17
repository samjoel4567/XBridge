import { v4 as uuidv4 } from 'uuid';

const SESSION_COOKIE = 'xbridge_sid';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Lightweight session identifier middleware.
 *
 * The app has no real authentication layer (login is a demo-only flow),
 * but every request still needs to be scoped to a single user so that
 * concurrent visitors don't read or overwrite each other's profile,
 * resume, and chat data. This assigns each browser an httpOnly random
 * id cookie and exposes it as req.sessionId for downstream routes.
 */
export function sessionMiddleware(req, res, next) {
    let sessionId = req.cookies?.[SESSION_COOKIE];

    if (!sessionId) {
        sessionId = uuidv4();
        res.cookie(SESSION_COOKIE, sessionId, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: ONE_WEEK_MS,
        });
    }

    req.sessionId = sessionId;
    next();
}
