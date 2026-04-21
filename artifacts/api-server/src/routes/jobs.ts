import { Router, type IRouter } from "express";
import { eq, ilike, and, sql, type SQL } from "drizzle-orm";
import { db, jobsTable, candidatesTable } from "@workspace/db";
import {
  CreateJobBody,
  UpdateJobBody,
  UpdateJobParams,
  GetJobParams,
  DeleteJobParams,
  ListJobsQueryParams,
  GetJobCandidatesParams,
  GetJobCandidatesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/jobs", async (req, res): Promise<void> => {
  const query = ListJobsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.status) {
    conditions.push(eq(jobsTable.status, query.data.status));
  }
  if (query.data.search) {
    conditions.push(ilike(jobsTable.title, `%${query.data.search}%`));
  }

  const jobs = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      company: jobsTable.company,
      department: jobsTable.department,
      location: jobsTable.location,
      jobType: jobsTable.jobType,
      description: jobsTable.description,
      requirements: jobsTable.requirements,
      skills: jobsTable.skills,
      experienceYears: jobsTable.experienceYears,
      salaryMin: jobsTable.salaryMin,
      salaryMax: jobsTable.salaryMax,
      status: jobsTable.status,
      createdAt: jobsTable.createdAt,
      updatedAt: jobsTable.updatedAt,
      candidateCount: sql<number>`(SELECT COUNT(*) FROM candidates WHERE candidates.job_id = ${jobsTable.id})::int`,
    })
    .from(jobsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(jobsTable.createdAt);

  res.json(jobs);
});

router.post("/jobs", async (req, res): Promise<void> => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [job] = await db.insert(jobsTable).values(parsed.data).returning();

  const result = { ...job, candidateCount: 0 };
  res.status(201).json(result);
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const params = GetJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      company: jobsTable.company,
      department: jobsTable.department,
      location: jobsTable.location,
      jobType: jobsTable.jobType,
      description: jobsTable.description,
      requirements: jobsTable.requirements,
      skills: jobsTable.skills,
      experienceYears: jobsTable.experienceYears,
      salaryMin: jobsTable.salaryMin,
      salaryMax: jobsTable.salaryMax,
      status: jobsTable.status,
      createdAt: jobsTable.createdAt,
      updatedAt: jobsTable.updatedAt,
      candidateCount: sql<number>`(SELECT COUNT(*) FROM candidates WHERE candidates.job_id = ${jobsTable.id})::int`,
    })
    .from(jobsTable)
    .where(eq(jobsTable.id, params.data.id));

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  res.json(job);
});

router.patch("/jobs/:id", async (req, res): Promise<void> => {
  const params = UpdateJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [job] = await db
    .update(jobsTable)
    .set(parsed.data)
    .where(eq(jobsTable.id, params.data.id))
    .returning();

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const candidateCount = await db
    .select({ count: sql<number>`COUNT(*)::int` })
    .from(candidatesTable)
    .where(eq(candidatesTable.jobId, job.id));

  res.json({ ...job, candidateCount: candidateCount[0]?.count ?? 0 });
});

router.delete("/jobs/:id", async (req, res): Promise<void> => {
  const params = DeleteJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .delete(jobsTable)
    .where(eq(jobsTable.id, params.data.id))
    .returning();

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/jobs/:id/candidates", async (req, res): Promise<void> => {
  const params = GetJobCandidatesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const query = GetJobCandidatesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [eq(candidatesTable.jobId, params.data.id)];
  if (query.data.status) {
    conditions.push(eq(candidatesTable.status, query.data.status));
  }
  if (query.data.minScore != null) {
    conditions.push(sql`${candidatesTable.overallScore} >= ${query.data.minScore}`);
  }

  const candidates = await db
    .select()
    .from(candidatesTable)
    .where(and(...conditions))
    .orderBy(sql`${candidatesTable.overallScore} DESC NULLS LAST`);

  res.json(candidates);
});

export default router;
