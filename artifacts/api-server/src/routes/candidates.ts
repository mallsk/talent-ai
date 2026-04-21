import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, candidatesTable, jobsTable, activityEventsTable } from "@workspace/db";
import {
  CreateCandidateBody,
  UpdateCandidateBody,
  UpdateCandidateParams,
  GetCandidateParams,
  DeleteCandidateParams,
  ListCandidatesQueryParams,
  AnalyzeCandidateParams,
  AnalyzeCandidateBody,
  VerifyCandidateProfileParams,
} from "@workspace/api-zod";
import { analyzeCandidate, verifyProfiles } from "../lib/ai-analysis";

const router: IRouter = Router();

router.get("/candidates", async (req, res): Promise<void> => {
  const query = ListCandidatesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.status) {
    conditions.push(eq(candidatesTable.status, query.data.status));
  }
  if (query.data.jobId != null) {
    conditions.push(eq(candidatesTable.jobId, query.data.jobId));
  }
  if (query.data.search) {
    conditions.push(ilike(candidatesTable.name, `%${query.data.search}%`));
  }

  const candidates = await db
    .select()
    .from(candidatesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(candidatesTable.createdAt);

  res.json(candidates);
});

router.post("/candidates", async (req, res): Promise<void> => {
  const parsed = CreateCandidateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [candidate] = await db.insert(candidatesTable).values({
    ...parsed.data,
    status: "pending",
  }).returning();

  // Log activity
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, parsed.data.jobId));
  await db.insert(activityEventsTable).values({
    type: "candidate_added",
    description: `${parsed.data.name} applied for ${job?.title ?? "a position"}`,
    candidateName: parsed.data.name,
    jobTitle: job?.title ?? null,
    score: null,
  });

  res.status(201).json(candidate);
});

router.get("/candidates/:id", async (req, res): Promise<void> => {
  const params = GetCandidateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [candidate] = await db
    .select()
    .from(candidatesTable)
    .where(eq(candidatesTable.id, params.data.id));

  if (!candidate) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }

  res.json(candidate);
});

router.patch("/candidates/:id", async (req, res): Promise<void> => {
  const params = UpdateCandidateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCandidateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [candidate] = await db
    .update(candidatesTable)
    .set(parsed.data)
    .where(eq(candidatesTable.id, params.data.id))
    .returning();

  if (!candidate) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }

  // Log shortlist activity
  if (parsed.data.status === "shortlisted") {
    await db.insert(activityEventsTable).values({
      type: "shortlisted",
      description: `${candidate.name} was shortlisted`,
      candidateName: candidate.name,
      jobTitle: null,
      score: candidate.overallScore ?? null,
    });
  }

  res.json(candidate);
});

router.delete("/candidates/:id", async (req, res): Promise<void> => {
  const params = DeleteCandidateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [candidate] = await db
    .delete(candidatesTable)
    .where(eq(candidatesTable.id, params.data.id))
    .returning();

  if (!candidate) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/candidates/:id/analyze", async (req, res): Promise<void> => {
  const params = AnalyzeCandidateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = AnalyzeCandidateBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [candidate] = await db
    .select()
    .from(candidatesTable)
    .where(eq(candidatesTable.id, params.data.id));

  if (!candidate) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }

  const [job] = await db
    .select()
    .from(jobsTable)
    .where(eq(jobsTable.id, body.data.jobId));

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const analysis = await analyzeCandidate(job, candidate);

  const [updated] = await db
    .update(candidatesTable)
    .set({
      status: "analyzed",
      overallScore: analysis.overallScore,
      skillsScore: analysis.skillsScore,
      experienceScore: analysis.experienceScore,
      educationScore: analysis.educationScore,
      profileVerificationScore: analysis.profileVerificationScore,
      extractedSkills: analysis.extractedSkills,
      experienceYears: analysis.experienceYears,
      education: analysis.education,
      aiSummary: analysis.aiSummary,
      aiStrengths: analysis.aiStrengths,
      aiWeaknesses: analysis.aiWeaknesses,
    })
    .where(eq(candidatesTable.id, params.data.id))
    .returning();

  // Log activity
  await db.insert(activityEventsTable).values({
    type: "analysis_complete",
    description: `AI analysis complete for ${candidate.name} — scored ${analysis.overallScore}/100`,
    candidateName: candidate.name,
    jobTitle: job.title,
    score: analysis.overallScore,
  });

  res.json(updated);
});

router.post("/candidates/:id/verify-profile", async (req, res): Promise<void> => {
  const params = VerifyCandidateProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [candidate] = await db
    .select()
    .from(candidatesTable)
    .where(eq(candidatesTable.id, params.data.id));

  if (!candidate) {
    res.status(404).json({ error: "Candidate not found" });
    return;
  }

  const verification = await verifyProfiles(candidate);

  const [updated] = await db
    .update(candidatesTable)
    .set({
      githubVerified: verification.githubVerified,
      githubRepoCount: verification.githubRepoCount,
      linkedinVerified: verification.linkedinVerified,
      profileVerificationScore: verification.profileVerificationScore,
    })
    .where(eq(candidatesTable.id, params.data.id))
    .returning();

  // Log activity
  await db.insert(activityEventsTable).values({
    type: "profile_verified",
    description: `Professional profiles verified for ${candidate.name}`,
    candidateName: candidate.name,
    jobTitle: null,
    score: null,
  });

  res.json(updated);
});

export default router;
