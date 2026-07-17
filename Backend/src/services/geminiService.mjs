import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '../config/config.mjs';

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || 'MOCK_KEY');
const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 8000,
    },
});

export async function analyzeResume(resumeText) {
    if (!GEMINI_API_KEY) {
        console.warn("No GEMINI_API_KEY defined. Returning mock analysis.");
        return getMockAnalysis();
    }
    
    try {
        const prompt = `You are an AI-powered Career Strategy Engine. Your goal is to act as a personalized mentor who helps students and early-career professionals navigate their career paths with data-driven insights.

Please analyze this resume and provide:
1. ATS Score (out of 100)
2. Keyword Optimization Suggestions
3. Formatting & Readability Feedback
4. Skills Detected (e.g. React, Node.js, etc.)
5. Missing Skills (e.g. AWS, Docker, etc.)
6. Improvement Suggestions
7. Recommended Internship Roles / Matches

Resume Content:
${resumeText}`;

        console.log("Calling Gemini API for resume analysis...");
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Gemini API resume analysis error:", error);
        return getMockAnalysis();
    }
}

export async function chatWithMentor(userQuery, profileContext) {
    if (!GEMINI_API_KEY) {
        console.warn("No GEMINI_API_KEY defined. Returning mock response.");
        return getMockChatResponse(userQuery);
    }
    
    try {
        const prompt = `You are a helpful AI Career Mentor at XBridge. You are helping a student.
Student Profile Context:
- Name: ${profileContext.fullName}
- College: ${profileContext.college}
- Degree/Dept: ${profileContext.degree} in ${profileContext.department} (${profileContext.currentYear})
- Skills: ${profileContext.skills.join(', ')}
- Interests: ${profileContext.careerInterests.join(', ')}
- GitHub URL: ${profileContext.githubUrl}
- Resume Score: ${profileContext.resumeScore}%
- Placement Readiness Score: ${profileContext.readinessScore}%

Resume Analysis Context (if any):
${profileContext.resumeAnalysis || 'None uploaded yet.'}

Instructions:
- Answer the student's question concisely, helpfully, and professionally.
- Ground your advice in their specific profile, skills, and target interests.
- Do not write complex software code, but you can suggest architectures, study paths, and learning milestones.

Student Question:
"${userQuery}"`;

        console.log("Calling Gemini API for career chat...");
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Gemini API chat error:", error);
        return getMockChatResponse(userQuery);
    }
}

function getMockAnalysis() {
    return `### 📊 Resume Analysis (Fallback Simulation)

**1. ATS Score: 85/100**
- Good overall document structure.
- Impact verbs are used but need more quantitative measurements.

**2. Keyword Optimization Suggestions**
- Add: *Microservices*, *Containerization*, *Cloud Scalability*.
- Strengthen references to database optimization.

**3. Formatting & Readability Feedback**
- Format: Single-page layout is correct.
- Readability: Clear section headings, bulleted projects are easy to scan.

**4. Skills Detected**
- Java, Spring Boot, React, SQL, Git, Python.

**5. Missing Skills**
- Docker, AWS, Redis, System Design.

**6. Improvement Suggestions**
- Quantify project impact (e.g., "improved query efficiency by 24% using caching").
- Link your GitHub repository URLs in the project descriptions.

**7. Recommended Internship Roles / Matches**
- Backend Engineering Intern (Stripe)
- Full-Stack Developer Intern (Linear)
- Core Infrastructure Intern (Vercel)`;
}

function getMockChatResponse(query) {
    const q = query.toLowerCase();
    if (q.includes('resume') || q.includes('ats')) {
        return "Your resume score is currently 91%. To reach 95%+, I suggest adding quantitative impact metrics (like '% speedups' or 'user counts') to your projects. You should also ensure Docker and cloud skills are listed.";
    }
    if (q.includes('mentor') || q.includes('interview')) {
        return "I recommend booking a mock screen session with Sarah Al-Mansoor (Senior Engineer at Stripe). She specializes in backend integrations and payment APIs, which matches your target career path!";
    }
    if (q.includes('skills') || q.includes('learn') || q.includes('grow')) {
        return "Based on your Career Roadmap, your next key learning milestone is **Docker & System Design**. Containerizing your React/SpringBoot projects will unlock high-tier internships at companies like Stripe and Google.";
    }
    return "That's a great question. Developing skills in scalable system design, Docker containerization, and backend caching (like Redis) will significantly increase your benchmark match rate for elite engineering roles.";
}
