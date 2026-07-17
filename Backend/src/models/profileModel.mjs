// In-memory profile store, keyed by session id.
//
// IMPORTANT: this was previously a single shared singleton object, meaning
// every visitor to the app read and wrote the *same* profile data. That's
// fixed here by keying storage per-session (see middleware/sessionMiddleware.mjs).
// This is still an in-memory store (data is lost on server restart and
// does not scale beyond a single process) - swap in a real database for
// production use.

function createDefaultProfile() {
    return {
        fullName: '',
        college: '',
        degree: '',
        department: '',
        currentYear: '',
        gradYear: '',
        careerInterests: [],
        skills: [],
        experienceLevel: 'Intermediate',
        dreamCompanies: [],
        resumeFile: null,
        resumeText: '',
        resumeAnalysis: '',
        githubUrl: '',
        githubData: null,
        linkedinUrl: '',
        leetcodeUser: '',
        portfolioUrl: '',
        cgpa: 0,
        readinessScore: 0,
        resumeScore: 0,
    };
}

// Only these fields may be written via updateProfile(). This prevents
// clients from injecting arbitrary/unexpected keys (or dangerous keys like
// "__proto__"/"constructor") into the stored profile via req.body.
const WRITABLE_FIELDS = new Set(Object.keys(createDefaultProfile()));

class ProfileStore {
    constructor() {
        this.profiles = new Map();
    }

    getProfile(sessionId) {
        if (!this.profiles.has(sessionId)) {
            this.profiles.set(sessionId, createDefaultProfile());
        }
        return this.profiles.get(sessionId);
    }

    updateProfile(sessionId, newData = {}) {
        const current = this.getProfile(sessionId);
        const sanitized = {};

        for (const key of Object.keys(newData)) {
            if (WRITABLE_FIELDS.has(key)) {
                sanitized[key] = newData[key];
            }
        }

        const updated = { ...current, ...sanitized };
        this.profiles.set(sessionId, updated);
        return updated;
    }
}

// Singleton store instance (holds many per-session profiles, not one shared profile)
const profileStore = new ProfileStore();
export default profileStore;
