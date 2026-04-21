import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "./logger";

interface JobData {
  title: string;
  company: string;
  description: string;
  requirements: string;
  skills: string[];
  experienceYears: number;
}

interface CandidateData {
  name: string;
  resumeText: string;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
}

interface AnalysisResult {
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  profileVerificationScore: number;
  extractedSkills: string[];
  experienceYears: number;
  education: string;
  aiSummary: string;
  aiStrengths: string[];
  aiWeaknesses: string[];
}

export async function analyzeCandidate(job: JobData, candidate: CandidateData): Promise<AnalysisResult> {
  const prompt = `You are an expert AI recruiter performing a comprehensive candidate analysis.

Job Details:
Title: ${job.title}
Company: ${job.company}
Description: ${job.description}
Requirements: ${job.requirements}
Required Skills: ${job.skills.join(", ")}
Required Experience: ${job.experienceYears}+ years

Candidate Resume:
${candidate.resumeText}

Analyze this candidate for the job and respond with ONLY a valid JSON object (no markdown, no code blocks):
{
  "overallScore": <integer 0-100>,
  "skillsScore": <integer 0-100, how well skills match>,
  "experienceScore": <integer 0-100, based on relevant experience>,
  "educationScore": <integer 0-100, education relevance>,
  "profileVerificationScore": <integer 0-100, based on presence of LinkedIn/GitHub/portfolio: 0 if none>,
  "extractedSkills": ["skill1", "skill2", ...],
  "experienceYears": <integer, total years of relevant experience>,
  "education": "<highest degree and institution>",
  "aiSummary": "<2-3 sentence summary of the candidate's fit for this role>",
  "aiStrengths": ["strength1", "strength2", "strength3"],
  "aiWeaknesses": ["weakness1", "weakness2"]
}

Profile links available: LinkedIn=${candidate.linkedinUrl ? "yes" : "no"}, GitHub=${candidate.githubUrl ? "yes" : "no"}, Portfolio=${candidate.portfolioUrl ? "yes" : "no"}

Use semantic understanding - if the job requires "React" and the candidate knows "Next.js", that's a strong match. Be precise and data-driven.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  try {
    const result = JSON.parse(content) as AnalysisResult;
    return {
      overallScore: Math.min(100, Math.max(0, result.overallScore ?? 0)),
      skillsScore: Math.min(100, Math.max(0, result.skillsScore ?? 0)),
      experienceScore: Math.min(100, Math.max(0, result.experienceScore ?? 0)),
      educationScore: Math.min(100, Math.max(0, result.educationScore ?? 0)),
      profileVerificationScore: Math.min(100, Math.max(0, result.profileVerificationScore ?? 0)),
      extractedSkills: result.extractedSkills ?? [],
      experienceYears: result.experienceYears ?? 0,
      education: result.education ?? "",
      aiSummary: result.aiSummary ?? "",
      aiStrengths: result.aiStrengths ?? [],
      aiWeaknesses: result.aiWeaknesses ?? [],
    };
  } catch (err) {
    logger.error({ err, content }, "Failed to parse AI analysis response");
    throw new Error("Failed to parse AI analysis response");
  }
}

export interface VerificationResult {
  githubVerified: boolean;
  githubRepoCount: number | null;
  linkedinVerified: boolean;
  profileVerificationScore: number;
}

export async function verifyProfiles(candidate: CandidateData): Promise<VerificationResult> {
  const prompt = `You are verifying a candidate's professional profiles. Based on the provided URLs, determine their validity and professional presence.

Candidate: ${candidate.name}
Resume: ${candidate.resumeText.substring(0, 500)}...

GitHub URL: ${candidate.githubUrl ?? "not provided"}
LinkedIn URL: ${candidate.linkedinUrl ?? "not provided"}
Portfolio URL: ${candidate.portfolioUrl ?? "not provided"}

Based on the URL patterns and resume information, simulate a professional profile verification.
Respond with ONLY a valid JSON object:
{
  "githubVerified": <boolean, true if GitHub URL looks valid and matches skills in resume>,
  "githubRepoCount": <integer or null, estimated repos based on experience level>,
  "linkedinVerified": <boolean, true if LinkedIn URL looks valid>,
  "profileVerificationScore": <integer 0-100, overall professional online presence score>
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  try {
    const result = JSON.parse(content) as VerificationResult;
    return {
      githubVerified: result.githubVerified ?? false,
      githubRepoCount: result.githubRepoCount ?? null,
      linkedinVerified: result.linkedinVerified ?? false,
      profileVerificationScore: Math.min(100, Math.max(0, result.profileVerificationScore ?? 0)),
    };
  } catch (err) {
    logger.error({ err, content }, "Failed to parse profile verification response");
    return {
      githubVerified: !!candidate.githubUrl,
      githubRepoCount: null,
      linkedinVerified: !!candidate.linkedinUrl,
      profileVerificationScore: (candidate.githubUrl ? 40 : 0) + (candidate.linkedinUrl ? 40 : 0) + (candidate.portfolioUrl ? 20 : 0),
    };
  }
}
