import { GoogleGenerativeAI } from '@google/generative-ai';

interface ResumeAnalysis {
  atsScore: number;
  feedback: string;
  keywords: string[];
  issues: string[];
}

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

export async function analyzeResume(resumeText: string): Promise<ResumeAnalysis> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
You are an expert ATS (Applicant Tracking System) analyzer and career coach. Analyze the following resume text and provide a detailed assessment.

Resume Text:
---
${resumeText.substring(0, 8000)} 
---

Respond with ONLY a valid JSON object in exactly this format (no markdown, no code blocks):
{
  "atsScore": <number between 0-100>,
  "feedback": "<detailed paragraph about resume quality, formatting, and improvements>",
  "keywords": ["<relevant technical skill/keyword 1>", "<keyword 2>", "...up to 10 keywords"],
  "issues": ["<specific issue 1>", "<specific issue 2>", "...up to 5 issues"]
}

Scoring criteria:
- Contact information completeness: 10 points
- Professional summary/objective: 10 points  
- Work experience quality & quantified achievements: 30 points
- Technical skills relevance: 20 points
- Education section: 10 points
- Formatting & ATS compatibility: 10 points
- Keywords & action verbs: 10 points
`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    
    // Parse JSON response
    const analysis = JSON.parse(responseText) as ResumeAnalysis;
    
    // Validate and clamp values
    return {
      atsScore: Math.min(100, Math.max(0, Math.round(analysis.atsScore))),
      feedback: analysis.feedback || 'Analysis complete.',
      keywords: Array.isArray(analysis.keywords) ? analysis.keywords.slice(0, 10) : [],
      issues: Array.isArray(analysis.issues) ? analysis.issues.slice(0, 5) : [],
    };
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    throw new Error('Failed to analyze resume with AI');
  }
}
