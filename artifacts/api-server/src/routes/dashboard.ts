import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, jobsTable, candidatesTable, activityEventsTable } from "@workspace/db";
import { GetRecentActivityQueryParams, GetTopCandidatesQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [jobStats] = await db
    .select({
      totalJobs: sql<number>`COUNT(*)::int`,
      openJobs: sql<number>`SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END)::int`,
    })
    .from(jobsTable);

  const [candidateStats] = await db
    .select({
      totalCandidates: sql<number>`COUNT(*)::int`,
      analyzedCandidates: sql<number>`SUM(CASE WHEN status IN ('analyzed', 'shortlisted') THEN 1 ELSE 0 END)::int`,
      shortlistedCandidates: sql<number>`SUM(CASE WHEN status = 'shortlisted' THEN 1 ELSE 0 END)::int`,
      avgScore: sql<number>`COALESCE(ROUND(AVG(overall_score))::int, 0)`,
      pendingCount: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)::int`,
    })
    .from(candidatesTable);

  res.json({
    totalJobs: jobStats?.totalJobs ?? 0,
    openJobs: jobStats?.openJobs ?? 0,
    totalCandidates: candidateStats?.totalCandidates ?? 0,
    analyzedCandidates: candidateStats?.analyzedCandidates ?? 0,
    shortlistedCandidates: candidateStats?.shortlistedCandidates ?? 0,
    avgScore: candidateStats?.avgScore ?? 0,
    analysisQueueSize: candidateStats?.pendingCount ?? 0,
  });
});

router.get("/dashboard/recent-activity", async (req, res): Promise<void> => {
  const query = GetRecentActivityQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const limit = query.data.limit ?? 10;

  const events = await db
    .select()
    .from(activityEventsTable)
    .orderBy(desc(activityEventsTable.createdAt))
    .limit(limit);

  res.json(events);
});

router.get("/dashboard/top-candidates", async (req, res): Promise<void> => {
  const query = GetTopCandidatesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const limit = query.data.limit ?? 5;

  const candidates = await db
    .select()
    .from(candidatesTable)
    .where(sql`${candidatesTable.overallScore} IS NOT NULL`)
    .orderBy(desc(candidatesTable.overallScore))
    .limit(limit);

  res.json(candidates);
});

router.get("/dashboard/score-distribution", async (_req, res): Promise<void> => {
  const buckets = await db
    .select({
      bucket: sql<string>`
        CASE
          WHEN overall_score >= 90 THEN '90-100'
          WHEN overall_score >= 80 THEN '80-89'
          WHEN overall_score >= 70 THEN '70-79'
          WHEN overall_score >= 60 THEN '60-69'
          WHEN overall_score >= 50 THEN '50-59'
          ELSE '0-49'
        END
      `,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(candidatesTable)
    .where(sql`${candidatesTable.overallScore} IS NOT NULL`)
    .groupBy(sql`1`)
    .orderBy(sql`1 DESC`);

  const distribution = [
    { range: "90-100", count: 0, label: "Excellent" },
    { range: "80-89", count: 0, label: "Strong" },
    { range: "70-79", count: 0, label: "Good" },
    { range: "60-69", count: 0, label: "Fair" },
    { range: "50-59", count: 0, label: "Below Average" },
    { range: "0-49", count: 0, label: "Poor" },
  ];

  for (const row of buckets) {
    const bucket = distribution.find((b) => b.range === row.bucket);
    if (bucket) bucket.count = row.count;
  }

  res.json(distribution);
});

export default router;
