import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { jobsTable } from "./jobs";

export const candidatesTable = pgTable("candidates", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => jobsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  location: text("location"),
  resumeText: text("resume_text").notNull(),
  linkedinUrl: text("linkedin_url"),
  githubUrl: text("github_url"),
  portfolioUrl: text("portfolio_url"),
  status: text("status").notNull().default("pending"),
  overallScore: integer("overall_score"),
  skillsScore: integer("skills_score"),
  experienceScore: integer("experience_score"),
  educationScore: integer("education_score"),
  profileVerificationScore: integer("profile_verification_score"),
  extractedSkills: text("extracted_skills").array().notNull().default([]),
  experienceYears: integer("experience_years"),
  education: text("education"),
  aiSummary: text("ai_summary"),
  aiStrengths: text("ai_strengths").array().notNull().default([]),
  aiWeaknesses: text("ai_weaknesses").array().notNull().default([]),
  githubVerified: boolean("github_verified").notNull().default(false),
  githubRepoCount: integer("github_repo_count"),
  linkedinVerified: boolean("linkedin_verified").notNull().default(false),
  recruiterNotes: text("recruiter_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCandidateSchema = createInsertSchema(candidatesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Candidate = typeof candidatesTable.$inferSelect;
