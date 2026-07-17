import profileModel from '../models/profileModel.mjs';
import { fetchGitHubAnalytics } from '../services/githubService.mjs';

// ─── Knowledge Graph Builder ──────────────────────────────────────────────────
const COMPANY_INTERNSHIP_MAP = {
    Google: 'Google STEP',
    Amazon: 'Amazon SDE',
    Microsoft: 'Microsoft Explore',
    Stripe: 'Stripe Intern',
    OpenAI: 'OpenAI Resident',
    Zoho: 'Zoho Dev Intern',
    Apple: 'Apple SWE Intern',
    Meta: 'Meta University'
};

const MENTOR_MAP = {
    Google: { id: 'mentor_google', label: 'Rahul Sharma' },
    Amazon: { id: 'mentor_amazon', label: 'Priya Nair' },
    Microsoft: { id: 'mentor_ms', label: 'Arun Mehta' },
    Stripe: { id: 'mentor_stripe', label: 'Sarah Al-Mansoor' },
    OpenAI: { id: 'mentor_openai', label: 'Alex Rivera' },
    Zoho: { id: 'mentor_zoho', label: 'Manoj Kumar' },
    Apple: { id: 'mentor_apple', label: 'Liu Wei' },
    Meta: { id: 'mentor_meta', label: 'Nina Osei' }
};

// Layout positions: hub in center, radiate outward
function radialPos(centerX, centerY, angle, radius) {
    return {
        x: Math.round(centerX + radius * Math.cos(angle)),
        y: Math.round(centerY + radius * Math.sin(angle))
    };
}

function buildKnowledgeGraph(profile) {
    const nodes = [];
    const edges = [];

    const skills = profile.skills || [];
    const companies = profile.dreamCompanies || [];
    const githubRepos = profile.githubData?.repositories || [];
    const githubLangs = profile.githubData?.languages || [];
    const careerGoal = profile.careerInterests?.[0] || 'Software Engineer';
    const userName = profile.fullName?.split(' ')[0] || 'You';

    const CX = 1000, CY = 1000;

    // Center node: the student
    nodes.push({ id: 'YOU', label: userName, type: 'student', x: CX, y: CY });

    // Career goal node (top)
    const goalId = 'GOAL_0';
    nodes.push({ id: goalId, label: careerGoal, type: 'goal', x: CX, y: CY - 150 });
    edges.push({ from: 'YOU', to: goalId });

    // Skills: left arc
    const allSkills = [...new Set([...skills, ...githubLangs])].slice(0, 8);
    allSkills.forEach((sk, i) => {
        const angle = Math.PI + (i - allSkills.length / 2) * (Math.PI / (allSkills.length + 1));
        const pos = radialPos(CX, CY, angle, 180);
        const id = `SKILL_${sk.replace(/\s+/g, '_')}`;
        nodes.push({ id, label: sk, type: 'skill', ...pos });
        edges.push({ from: 'YOU', to: id });
        edges.push({ from: id, to: goalId });
    });

    // GitHub repos: bottom-left
    githubRepos.slice(0, 4).forEach((repo, i) => {
        const angle = (Math.PI * 1.1) + (i * 0.3);
        const pos = radialPos(CX, CY, angle, 280);
        const id = `REPO_${i}`;
        const label = repo.name.length > 14 ? repo.name.substring(0, 13) + '…' : repo.name;
        nodes.push({ id, label, type: 'project', ...pos });
        edges.push({ from: 'YOU', to: id });
        // Connect repo to its language skill if present
        if (repo.language) {
            const skillId = `SKILL_${repo.language.replace(/\s+/g, '_')}`;
            if (nodes.find(n => n.id === skillId)) {
                edges.push({ from: skillId, to: id });
            }
        }
    });

    // If no GitHub repos, use generic project nodes from skills
    if (githubRepos.length === 0 && skills.length > 0) {
        skills.slice(0, 3).forEach((sk, i) => {
            const angle = (Math.PI * 1.1) + (i * 0.3);
            const pos = radialPos(CX, CY, angle, 280);
            const id = `PROJ_${i}`;
            nodes.push({ id, label: `${sk} Project`, type: 'project', ...pos });
            edges.push({ from: 'YOU', to: id });
        });
    }

    // Companies: right arc
    const targetCompanies = companies.length > 0 ? companies.slice(0, 5) : ['Google', 'Amazon', 'Microsoft'];
    targetCompanies.forEach((comp, i) => {
        const angle = -Math.PI / 4 + (i - targetCompanies.length / 2) * (Math.PI / (targetCompanies.length + 2));
        const pos = radialPos(CX, CY, angle, 280);
        const id = `COMP_${comp.replace(/\s+/g, '_')}`;
        nodes.push({ id, label: comp, type: 'company', ...pos });
        edges.push({ from: goalId, to: id });

        // Internship node
        const internLabel = COMPANY_INTERNSHIP_MAP[comp] || `${comp} Intern`;
        const internPos = radialPos(pos.x, pos.y, angle - 0.3, 120);
        const internId = `INTERN_${comp}`;
        nodes.push({ id: internId, label: internLabel, type: 'internship', ...internPos });
        edges.push({ from: id, to: internId });

        // Mentor node
        const mentorData = MENTOR_MAP[comp];
        if (mentorData) {
            const mentorPos = radialPos(pos.x, pos.y, angle + 0.3, 120);
            nodes.push({ id: mentorData.id, label: mentorData.label, type: 'mentor', ...mentorPos });
            edges.push({ from: id, to: mentorData.id });
        }
    });

    // Growth / gap skills: bottom-right
    const GROWTH_SKILLS = ['Docker', 'AWS', 'System Design', 'Kubernetes', 'Redis', 'Microservices', 'TypeScript', 'CI/CD'];
    const gapSkills = GROWTH_SKILLS.filter(gs => !allSkills.map(s => s.toLowerCase()).includes(gs.toLowerCase())).slice(0, 5);
    gapSkills.forEach((gs, i) => {
        const angle = Math.PI / 2 + (i - gapSkills.length / 2) * 0.35;
        const pos = radialPos(CX, CY, angle, 220);
        const id = `GROWTH_${gs.replace(/\s+/g, '_')}`;
        nodes.push({ id, label: gs, type: 'growth', ...pos });
        // Connect gap skill to goal (dashed / aspirational)
        edges.push({ from: goalId, to: id });
    });

    return { nodes, edges };
}


// ─── Skill Catalog ────────────────────────────────────────────────────────────
const SKILL_ROADMAP = {
    React: {
        title: 'React & Frontend Architecture',
        tasks: ['Build reusable component library with hooks', 'Implement Redux or Zustand state management', 'Optimize bundle size with code splitting'],
        hours: '8 Hours', difficulty: 'Medium'
    },
    Python: {
        title: 'Python Data & Automation',
        tasks: ['Implement data pipelines with Pandas and NumPy', 'Build REST APIs using FastAPI or Flask', 'Automate scripts for CI/CD integration'],
        hours: '7 Hours', difficulty: 'Medium'
    },
    Java: {
        title: 'Java Core & Advanced Concepts',
        tasks: ['Practice Java concurrency and thread pools', 'Implement advanced collections and streams', 'Build object-oriented design pattern examples'],
        hours: '9 Hours', difficulty: 'Hard'
    },
    SpringBoot: {
        title: 'Spring Boot Microservices',
        tasks: ['Implement Spring Boot REST microservice', 'Set up API Gateway and service discovery', 'Integrate Spring Security JWT auth'],
        hours: '10 Hours', difficulty: 'Hard'
    },
    SQL: {
        title: 'SQL & Database Optimization',
        tasks: ['Optimize complex JOIN queries with indexes', 'Implement stored procedures and triggers', 'Learn sharding and replication strategies'],
        hours: '6 Hours', difficulty: 'Medium'
    },
    Git: {
        title: 'Advanced Git Workflows',
        tasks: ['Master rebase, cherry-pick, and squash', 'Configure branch protection rules and CI hooks', 'Build automated PR review pipelines'],
        hours: '4 Hours', difficulty: 'Easy'
    },
    Docker: {
        title: 'Docker & Containerization',
        tasks: ['Containerize one backend project', 'Set up Docker Compose multi-service stack', 'Watch Docker networking and volumes tutorial'],
        hours: '6 Hours', difficulty: 'Medium'
    },
    AWS: {
        title: 'AWS Cloud Fundamentals',
        tasks: ['Complete AWS Certified Cloud Practitioner prep', 'Deploy static project to S3 and CloudFront', 'Learn EC2 compute and IAM roles'],
        hours: '8 Hours', difficulty: 'Medium'
    },
    TypeScript: {
        title: 'TypeScript & Type Systems',
        tasks: ['Migrate a React project to TypeScript', 'Implement generics and advanced type utilities', 'Integrate TypeScript with Node backend'],
        hours: '5 Hours', difficulty: 'Medium'
    },
    'System Design': {
        title: 'System Design Core Principles',
        tasks: ['Study load balancer and proxy routing algorithms', 'Set up database scaling, sharding, and replication', 'Configure distributed caching and message queues'],
        hours: '8 Hours', difficulty: 'Hard'
    },
    'Machine Learning': {
        title: 'Machine Learning Fundamentals',
        tasks: ['Build classification models with scikit-learn', 'Implement neural networks with PyTorch or TensorFlow', 'Deploy model as REST API endpoint'],
        hours: '12 Hours', difficulty: 'Hard'
    },
    default: {
        title: 'DSA & Problem Solving',
        tasks: ['Solve 50 high-frequency LeetCode problems', 'Study arrays, trees, and graph algorithms', 'Practice dynamic programming patterns'],
        hours: '8 Hours', difficulty: 'Medium'
    }
};

// Skill progress: existing skills = higher base, missing ones = low
function buildSkillProgress(profileSkills) {
    const known = profileSkills || [];
    const allSkills = [...new Set([...known, 'System Design', 'DSA', 'Git'])];
    return allSkills.slice(0, 8).map(name => {
        const isKnown = known.includes(name);
        const base = isKnown ? 60 : 10;
        const variance = isKnown ? Math.floor(Math.random() * 30) : Math.floor(Math.random() * 15);
        return { name, val: base + variance };
    });
}

// Placement probability based on readiness score + dream company difficulty
const COMPANY_DIFFICULTY = {
    Google: 15, Microsoft: 10, Amazon: 8, Apple: 18, Meta: 16,
    Stripe: 12, Netflix: 14, OpenAI: 20, Zoho: 2, Infosys: 0, TCS: 0, Wipro: 1
};

function buildPlacementProbability(profile) {
    const base = profile.readinessScore || 50;
    const companies = profile.dreamCompanies && profile.dreamCompanies.length > 0
        ? profile.dreamCompanies
        : ['Google', 'Microsoft', 'Amazon', 'Zoho'];

    return companies.slice(0, 5).map(company => {
        const difficulty = COMPANY_DIFFICULTY[company] ?? 8;
        const score = Math.min(98, Math.max(30, base - difficulty + Math.floor(Math.random() * 5)));
        return { company, score };
    });
}

// Full 8-week roadmap generated from user's skills
function buildRoadmapTimeline(profileSkills, dreamCompanies) {
    const skills = profileSkills || [];
    const weeks = [];

    // Weeks 1-5: skill-based learning
    const roadmapSkills = [...skills];
    // Always add DSA, System Design, Project week, Application week
    for (let i = 0; i < Math.min(5, roadmapSkills.length); i++) {
        const sk = roadmapSkills[i];
        const entry = SKILL_ROADMAP[sk] || { ...SKILL_ROADMAP.default, title: `Master ${sk}` };
        weeks.push({
            week: `Week ${i + 1}`,
            title: entry.title,
            tasks: entry.tasks,
            hours: entry.hours,
            difficulty: entry.difficulty,
            status: 'not-started'
        });
    }

    // Fill remaining weeks up to Week 8 with standard career milestones
    if (weeks.length < 6) {
        weeks.push({
            week: `Week ${weeks.length + 1}`,
            title: 'Resume Optimization & Audits',
            tasks: ['Run ATS scans on your resume layout', 'Add measurable metrics and quantified achievements', 'Update GitHub repos with clean README guidelines'],
            hours: '5 Hours', difficulty: 'Easy', status: 'not-started'
        });
    }
    if (weeks.length < 7) {
        const companiesLabel = dreamCompanies?.slice(0, 2).join(', ') || 'Top Companies';
        weeks.push({
            week: `Week ${weeks.length + 1}`,
            title: 'Tech Interview Loop Prep',
            tasks: ['Complete high-frequency DSA programming tasks', `Book mock screens with ${companiesLabel} alumni mentors`, 'Practice STAR format responses for behavioral rounds'],
            hours: '10 Hours', difficulty: 'Hard', status: 'not-started'
        });
    }
    if (weeks.length < 8) {
        const applyTo = dreamCompanies?.slice(0, 3).join(', ') || 'Dream Companies';
        weeks.push({
            week: `Week ${weeks.length + 1}`,
            title: 'Targeted Applications Launch',
            tasks: [`Apply directly for ${applyTo} internship roles`, 'Leverage alumni references to expedite reviews', 'Track matching statuses on the dashboard Job Finder'],
            hours: '6 Hours', difficulty: 'Medium', status: 'not-started'
        });
    }

    return weeks.slice(0, 8);
}

// Milestones based on connected profiles
function buildMilestones(profile) {
    return [
        { icon: '📄', name: 'Resume Optimized', status: profile.resumeFile ? 'complete' : 'pending' },
        { icon: '🐙', name: 'GitHub Connected', status: profile.githubUrl ? 'complete' : 'pending' },
        { icon: '💼', name: 'LinkedIn Linked', status: profile.linkedinUrl ? 'complete' : 'pending' },
        { icon: '🏆', name: 'Skills Mapped', status: profile.skills?.length > 0 ? 'complete' : 'pending' },
        { icon: '🤝', name: 'Mock Interview Prep', status: 'pending' },
        { icon: '🎯', name: `${profile.dreamCompanies?.[0] || 'Dream Company'} Ready`, status: 'pending' }
    ];
}

// AI Guidelines generated from user's gaps
function buildAiGuidelines(profile) {
    const skills = profile.skills || [];
    const lines = [];

    if (!skills.includes('Docker')) lines.push({ color: 'green', text: 'Learn Docker container fundamentals before deploying cloud services.' });
    if (!skills.includes('AWS') && !skills.includes('Azure')) lines.push({ color: 'green', text: 'Complete at least one cloud certification (AWS or GCP) to stand out.' });
    if (!profile.githubUrl) lines.push({ color: 'yellow', text: 'Connect your GitHub to showcase real projects to recruiters.' });
    else lines.push({ color: 'yellow', text: 'Improve your GitHub profile with detailed project README files.' });
    if (!skills.includes('System Design')) lines.push({ color: 'yellow', text: 'Practice high-frequency System Design questions for senior roles.' });
    lines.push({ color: 'blue', text: 'Book introductory mocks with backend mentors to audit your gaps.' });
    lines.push({ color: 'blue', text: 'Schedule your first mock tech interview session by end of week.' });

    return lines.slice(0, 6);
}

// ─── Main enrichment function ─────────────────────────────────────────────────
function populateCareerCenterData(profile) {
    // Opportunities
    const companyCatalog = {
        Google: { company: 'Google', title: 'Google STEP Internship', deadline: 'Oct 15 • Software', logo: 'G', color: '#EA4335', match: 95, key: 'step' },
        Amazon: { company: 'Amazon', title: 'Amazon SDE Internship', deadline: 'Nov 01 • Backend', logo: 'A', color: '#111827', match: 92, key: 'amazon_sde' },
        Stripe: { company: 'Stripe', title: 'Stripe Software Engineer Intern', deadline: 'Oct 28 • Payments API', logo: 'S', color: '#635BFF', match: 96, key: 'stripe_intern' },
        Zoho: { company: 'Zoho', title: 'Zoho Software Developer Intern', deadline: 'Nov 12 • Core Product', logo: 'Z', color: '#F4B400', match: 94, key: 'zoho_intern' },
        OpenAI: { company: 'OpenAI', title: 'OpenAI AI Resident / Intern', deadline: 'Dec 05 • Research SDE', logo: 'O', color: '#10a37f', match: 97, key: 'openai_resident' },
        Microsoft: { company: 'Microsoft', title: 'Microsoft Explore Internship', deadline: 'Nov 20 • Cloud', logo: 'M', color: '#00a4ef', match: 93, key: 'ms_explore' },
        Apple: { company: 'Apple', title: 'Apple SWE Internship', deadline: 'Dec 01 • Core OS', logo: 'A', color: '#555', match: 88, key: 'apple_swe' },
        Meta: { company: 'Meta', title: 'Meta University Program', deadline: 'Oct 10 • AI/ML', logo: 'M', color: '#1877f2', match: 91, key: 'meta_uni' },
    };
    let selectedOpps = (profile.dreamCompanies || []).map(c => companyCatalog[c]).filter(Boolean);
    if (selectedOpps.length === 0) selectedOpps = [companyCatalog.Google, companyCatalog.Amazon];
    else if (selectedOpps.length === 1) {
        const fallback = Object.values(companyCatalog).find(c => c.company !== selectedOpps[0].company);
        if (fallback) selectedOpps.push(fallback);
    }
    profile.upcomingOpportunities = selectedOpps.slice(0, 2);

    // Mentors
    const mentorCatalog = {
        Google: { id: 'rahul', name: 'Rahul Sharma', company: 'Google • Backend Engineer', match: 95, avatar: 'RS', color: '#EA4335' },
        Amazon: { id: 'priya', name: 'Priya Nair', company: 'Amazon • SDE II', match: 92, avatar: 'PN', color: '#FF9900' },
        Stripe: { id: 'sarah', name: 'Sarah Al-Mansoor', company: 'Stripe • Core Infrastructure', match: 96, avatar: 'SA', color: '#635BFF' },
        Zoho: { id: 'manoj', name: 'Manoj Kumar', company: 'Zoho • Technical Architect', match: 93, avatar: 'MK', color: '#F4B400' },
        OpenAI: { id: 'alex', name: 'Alex Rivera', company: 'OpenAI • Research Engineer', match: 98, avatar: 'AR', color: '#10a37f' },
        Microsoft: { id: 'arun', name: 'Arun Mehta', company: 'Microsoft • Azure SDE', match: 94, avatar: 'AM', color: '#00a4ef' },
        Apple: { id: 'liu', name: 'Liu Wei', company: 'Apple • Core OS Team', match: 89, avatar: 'LW', color: '#555' },
        Meta: { id: 'nina', name: 'Nina Osei', company: 'Meta • ML Platform', match: 92, avatar: 'NO', color: '#1877f2' },
    };
    let selectedMentors = (profile.dreamCompanies || []).map(c => mentorCatalog[c]).filter(Boolean);
    if (selectedMentors.length === 0) selectedMentors = [mentorCatalog.Google, mentorCatalog.Amazon];
    else if (selectedMentors.length === 1) {
        const fallback = Object.values(mentorCatalog).find(m => m.id !== selectedMentors[0].id);
        if (fallback) selectedMentors.push(fallback);
    }
    profile.recommendedMentors = selectedMentors.slice(0, 2);

    // Goals checklist
    const primarySkill = profile.skills?.[0] || 'Java';
    profile.goalsChecklist = [
        { text: `Solve 2 DSA ${primarySkill} problems`, done: false },
        { text: `Build ${profile.skills?.[1] || 'React'} interface components`, done: false },
        { text: profile.resumeFile ? `Resume parsed: ${profile.resumeFile}` : 'Upload profile resume details', done: !!profile.resumeFile },
        { text: profile.githubUrl ? `Scanned GitHub @${profile.githubUrl.split('/').pop()}` : 'Connect public GitHub account', done: !!profile.githubUrl }
    ];

    // Command center milestones (short)
    const milestonesMap = {
        React: { week: 'Week 1', desc: 'Deploy production-grade React components' },
        Python: { week: 'Week 1', desc: 'Build Python data pipelines and REST APIs' },
        Java: { week: 'Week 1', desc: 'Practice Java concurrency and design patterns' },
        SpringBoot: { week: 'Week 2', desc: 'Develop Spring Boot microservice REST endpoints' },
        SQL: { week: 'Week 2', desc: 'Optimize SQL query indexes and transactions' },
        Git: { week: 'Week 1', desc: 'Configure Git workflows and branch protection rules' },
    };
    let shortMilestones = (profile.skills || []).slice(0, 3).map((sk, idx) => ({
        week: `Week ${idx + 1}`,
        desc: milestonesMap[sk]?.desc || `Implement production-grade ${sk} features`
    }));
    if (shortMilestones.length < 3) shortMilestones.push({ week: `Week ${shortMilestones.length + 1}`, desc: 'Complete Arrays and String DSA puzzles' });
    profile.roadmapMilestones = shortMilestones;

    // ── NEW DYNAMIC DATA ──────────────────────────────────────────────────────

    // Full roadmap timeline (8 weeks)
    profile.roadmapTimeline = buildRoadmapTimeline(profile.skills, profile.dreamCompanies);

    // Skill progress bars
    profile.skillProgress = buildSkillProgress(profile.skills);

    // Placement probability bars
    profile.placementProbability = buildPlacementProbability(profile);

    // Milestone achievements
    profile.milestoneAchievements = buildMilestones(profile);

    // AI Roadmap guidelines
    profile.aiGuidelines = buildAiGuidelines(profile);

    // Dynamic Knowledge Graph
    profile.knowledgeGraph = buildKnowledgeGraph(profile);

    return profile;
}

// ─── Exported Controllers ─────────────────────────────────────────────────────
export async function getProfile(req, res) {
    try {
        const profile = profileModel.getProfile(req.sessionId);
        const enriched = populateCareerCenterData({ ...profile });
        res.json(enriched);
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).json({ success: false, error: error.message });
    }
}

export async function updateProfile(req, res) {
    try {
        const newData = req.body;
        console.log("Updating profile data:", newData);
        const updated = profileModel.updateProfile(req.sessionId, newData);
        const enriched = populateCareerCenterData({ ...updated });
        res.json({ success: true, profile: enriched });
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ success: false, error: error.message });
    }
}

export async function analyzeProfile(req, res) {
    try {
        const profile = profileModel.getProfile(req.sessionId);
        console.log("Analyzing user profile for:", profile.fullName);

        if (profile.githubUrl) {
            const gitAnalytics = await fetchGitHubAnalytics(profile.githubUrl);
            profileModel.updateProfile(req.sessionId, { githubData: gitAnalytics });
        }

        const totalSkills = 8;
        const activeCount = profile.skills ? profile.skills.length : 4;
        const computedReadiness = Math.min(100, Math.round((activeCount / totalSkills) * 100) + 20);
        const computedResumeScore = profile.resumeText ? 94 : 91;

        const updated = profileModel.updateProfile(req.sessionId, {
            readinessScore: computedReadiness,
            resumeScore: computedResumeScore
        });

        const enriched = populateCareerCenterData({ ...updated });

        res.json({
            success: true,
            message: "Profile analysis complete.",
            profile: enriched
        });
    } catch (error) {
        console.error("Error during profile analysis:", error);
        res.status(500).json({ success: false, error: error.message });
    }
}
