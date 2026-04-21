import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import {
  useGetJob,
  useCreateCandidate,
  useAnalyzeCandidate,
  getListCandidatesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BrainCircuit,
  MapPin,
  Clock,
  Star,
  ArrowLeft,
  CheckCircle2,
  Github,
  Linkedin,
  Globe,
  Loader2,
  DollarSign,
  Send,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScoreRing } from "@/components/ui/score-ring";

type Stage = "form" | "submitting" | "analyzing" | "done";

interface AnalysisResult {
  overallScore: number | null;
  skillsScore: number | null;
  experienceScore: number | null;
  educationScore: number | null;
  profileVerificationScore: number | null;
  aiSummary: string | null;
  aiStrengths: string[];
  aiWeaknesses: string[];
}

function jobTypeLabel(t: string) {
  const map: Record<string, string> = {
    "full-time": "Full-Time",
    "part-time": "Part-Time",
    contract: "Contract",
    remote: "Remote",
  };
  return map[t] ?? t;
}

function ScoreBar({ label, score }: { label: string; score: number | null | undefined }) {
  const val = score ?? 0;
  const colorClass =
    val >= 80 ? "bg-emerald-500" : val >= 60 ? "bg-primary" : val >= 40 ? "bg-yellow-500" : "bg-red-500";
  const textColor =
    val >= 80 ? "text-emerald-400" : val >= 60 ? "text-primary" : val >= 40 ? "text-yellow-400" : "text-red-400";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-muted-foreground uppercase">{label}</span>
        <span className={`font-bold ${textColor}`}>{score ?? "—"}</span>
      </div>
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colorClass}`}
          style={{ width: `${val}%` }}
        />
      </div>
    </div>
  );
}

export default function ApplyJob() {
  const { jobId } = useParams();
  const id = Number(jobId);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [stage, setStage] = useState<Stage>("form");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    resumeText: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
  });

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const { data: job, isLoading: jobLoading } = useGetJob(id, {
    query: { enabled: !!id },
  });

  const createCandidate = useCreateCandidate();
  const analyzeCandidate = useAnalyzeCandidate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.resumeText.trim()) {
      toast({ title: "Please paste your resume", variant: "destructive" });
      return;
    }

    setStage("submitting");

    createCandidate.mutate(
      {
        data: {
          jobId: id,
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          location: form.location || undefined,
          resumeText: form.resumeText,
          linkedinUrl: form.linkedinUrl || undefined,
          githubUrl: form.githubUrl || undefined,
          portfolioUrl: form.portfolioUrl || undefined,
        },
      },
      {
        onSuccess: (candidate) => {
          queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          setStage("analyzing");

          analyzeCandidate.mutate(
            { id: candidate.id, data: { jobId: id } },
            {
              onSuccess: (analyzed) => {
                setResult({
                  overallScore: analyzed.overallScore ?? null,
                  skillsScore: analyzed.skillsScore ?? null,
                  experienceScore: analyzed.experienceScore ?? null,
                  educationScore: analyzed.educationScore ?? null,
                  profileVerificationScore: analyzed.profileVerificationScore ?? null,
                  aiSummary: analyzed.aiSummary ?? null,
                  aiStrengths: analyzed.aiStrengths,
                  aiWeaknesses: analyzed.aiWeaknesses,
                });
                setStage("done");
              },
              onError: () => {
                setStage("done");
                setResult(null);
              },
            }
          );
        },
        onError: () => {
          setStage("form");
          toast({ title: "Submission failed. Please try again.", variant: "destructive" });
        },
      }
    );
  };

  if (jobLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-40 w-full max-w-3xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background text-foreground font-mono flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Job not found or no longer available</p>
          <Button asChild variant="outline" className="font-mono"><Link href="/portal">Browse Open Jobs</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      {/* Nav */}
      <nav className="sticky top-0 z-40 h-16 border-b border-white/5 bg-background/80 backdrop-blur flex items-center px-6 md:px-12">
        <Link href="/" className="flex items-center gap-2 mr-auto">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
            <BrainCircuit size={14} className="text-primary-foreground" />
          </div>
          <span className="font-bold text-sm tracking-widest text-primary uppercase">
            TalentSleuth<span className="text-muted-foreground">.AI</span>
          </span>
        </Link>
        <Button asChild variant="ghost" size="sm" className="font-mono text-muted-foreground gap-2">
          <Link href="/portal"><ArrowLeft size={14} /> All Jobs</Link>
        </Button>
      </nav>

      <div className="max-w-5xl mx-auto px-6 md:px-12 py-10">
        {/* Job header */}
        <div className="mb-8 pb-8 border-b border-border/40">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{job.title}</h1>
                <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                  HIRING
                </Badge>
              </div>
              <p className="text-muted-foreground mb-3">{job.company} &mdash; {job.department}</p>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><MapPin size={12} className="text-primary" />{job.location}</span>
                <span className="flex items-center gap-1.5"><Clock size={12} className="text-primary" />{jobTypeLabel(job.jobType)}</span>
                <span className="flex items-center gap-1.5"><Star size={12} className="text-primary" />{job.experienceYears}+ years experience</span>
                {(job.salaryMin || job.salaryMax) && (
                  <span className="flex items-center gap-1.5">
                    <DollarSign size={12} className="text-primary" />
                    {job.salaryMin ? `$${(job.salaryMin / 1000).toFixed(0)}k` : ""}
                    {job.salaryMin && job.salaryMax ? " – " : ""}
                    {job.salaryMax ? `$${(job.salaryMax / 1000).toFixed(0)}k` : ""}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — job details */}
          <div className="space-y-5">
            {job.description && (
              <Card className="border-border/50 bg-card/40 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">About the Role</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
                </CardContent>
              </Card>
            )}
            {job.requirements && (
              <Card className="border-border/50 bg-card/40 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                </CardContent>
              </Card>
            )}
            {job.skills.length > 0 && (
              <Card className="border-border/50 bg-card/40 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Skills We Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs border border-primary/20">
                        {skill}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-primary/20 bg-primary/5 backdrop-blur">
              <CardContent className="py-5">
                <div className="flex items-center gap-2 mb-2">
                  <BrainCircuit size={14} className="text-primary" />
                  <span className="text-xs font-mono uppercase tracking-widest text-primary">AI Analysis Included</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  After you apply, our AI instantly analyzes your resume against this job's requirements and gives
                  you a transparent match score with strengths and gaps.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right — form or result */}
          <div className="lg:col-span-2">
            {stage === "done" ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-5">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle2 size={24} className="text-emerald-400" />
                  <div>
                    <h2 className="font-bold text-lg">Application Submitted!</h2>
                    <p className="text-sm text-muted-foreground">AI analysis complete · {job.title} at {job.company}</p>
                  </div>
                </div>

                {result ? (
                  <Card className="border-primary/20 bg-card/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <BrainCircuit size={14} className="text-primary" /> Your AI Match Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center gap-6">
                        <ScoreRing score={result.overallScore ?? 0} size={100} />
                        <div className="flex-1 space-y-3">
                          <ScoreBar label="Skills Match" score={result.skillsScore} />
                          <ScoreBar label="Experience" score={result.experienceScore} />
                          <ScoreBar label="Education" score={result.educationScore} />
                          <ScoreBar label="Profile" score={result.profileVerificationScore} />
                        </div>
                      </div>

                      {result.aiSummary && (
                        <div>
                          <p className="text-xs font-mono uppercase text-muted-foreground mb-2">AI Summary</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{result.aiSummary}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {result.aiStrengths.length > 0 && (
                          <div>
                            <p className="text-xs font-mono uppercase text-emerald-400 mb-2">Your Strengths</p>
                            <ul className="space-y-1.5">
                              {result.aiStrengths.map((s, i) => (
                                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                  <CheckCircle2 size={11} className="text-emerald-400 mt-0.5 shrink-0" />
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {result.aiWeaknesses.length > 0 && (
                          <div>
                            <p className="text-xs font-mono uppercase text-amber-400 mb-2">Areas to Strengthen</p>
                            <ul className="space-y-1.5">
                              {result.aiWeaknesses.map((w, i) => (
                                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                  <Star size={11} className="text-amber-400 mt-0.5 shrink-0" />
                                  {w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-border/50 bg-card/50">
                    <CardContent className="py-8 text-center">
                      <CheckCircle2 size={28} className="text-emerald-400 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">Application received. The recruiter will review your profile.</p>
                    </CardContent>
                  </Card>
                )}

                <Button asChild variant="outline" className="font-mono gap-2">
                  <Link href="/portal"><ArrowLeft size={14} /> Browse More Jobs</Link>
                </Button>
              </div>
            ) : (stage === "submitting" || stage === "analyzing") ? (
              <div className="flex flex-col items-center justify-center py-24 gap-6 animate-in fade-in duration-300">
                <div className="w-16 h-16 rounded-full border-2 border-primary/20 bg-primary/10 flex items-center justify-center">
                  <Loader2 size={28} className="text-primary animate-spin" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-base mb-1">
                    {stage === "submitting" ? "Submitting your application..." : "AI is analyzing your profile..."}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {stage === "submitting"
                      ? "Securely sending your details"
                      : "Matching your skills and experience to the job requirements"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className={`w-2 h-2 rounded-full ${stage === "submitting" ? "bg-primary" : "bg-primary/30"} transition-colors duration-500`} />
                  <div className={`w-2 h-2 rounded-full ${stage === "analyzing" ? "bg-primary" : "bg-primary/30"} transition-colors duration-500`} />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-300">
                <Card className="border-border/50 bg-card/40 backdrop-blur">
                  <CardHeader className="pb-3">
                    <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Personal Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="font-mono text-xs uppercase text-muted-foreground">Full Name *</Label>
                        <Input
                          className="font-mono bg-background/50"
                          placeholder="Jane Smith"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="font-mono text-xs uppercase text-muted-foreground">Email *</Label>
                        <Input
                          type="email"
                          className="font-mono bg-background/50"
                          placeholder="jane@example.com"
                          value={form.email}
                          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="font-mono text-xs uppercase text-muted-foreground">Phone</Label>
                        <Input
                          className="font-mono bg-background/50"
                          placeholder="+1 (555) 000-0000"
                          value={form.phone}
                          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="font-mono text-xs uppercase text-muted-foreground">Location</Label>
                        <Input
                          className="font-mono bg-background/50"
                          placeholder="San Francisco, CA"
                          value={form.location}
                          onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/40 backdrop-blur">
                  <CardHeader className="pb-3">
                    <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Professional Profiles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs text-muted-foreground">Adding profiles improves your AI match score through verification.</p>
                    <div className="space-y-1.5">
                      <Label className="font-mono text-xs uppercase text-muted-foreground flex items-center gap-1.5">
                        <Linkedin size={12} /> LinkedIn URL
                      </Label>
                      <Input
                        className="font-mono bg-background/50"
                        placeholder="https://linkedin.com/in/yourname"
                        value={form.linkedinUrl}
                        onChange={(e) => setForm((f) => ({ ...f, linkedinUrl: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-mono text-xs uppercase text-muted-foreground flex items-center gap-1.5">
                        <Github size={12} /> GitHub URL
                      </Label>
                      <Input
                        className="font-mono bg-background/50"
                        placeholder="https://github.com/yourname"
                        value={form.githubUrl}
                        onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="font-mono text-xs uppercase text-muted-foreground flex items-center gap-1.5">
                        <Globe size={12} /> Portfolio URL
                      </Label>
                      <Input
                        className="font-mono bg-background/50"
                        placeholder="https://yourportfolio.com"
                        value={form.portfolioUrl}
                        onChange={(e) => setForm((f) => ({ ...f, portfolioUrl: e.target.value }))}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/40 backdrop-blur">
                  <CardHeader className="pb-3">
                    <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Resume *</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      className="font-mono bg-background/50 min-h-[240px] text-sm"
                      placeholder={`Paste your resume content here. Include:\n\n• Work Experience (company, role, dates, responsibilities)\n• Education (degree, institution, graduation year)\n• Skills and technologies\n• Projects and achievements\n\nThe more detail you provide, the more accurate your AI match score will be.`}
                      value={form.resumeText}
                      onChange={(e) => setForm((f) => ({ ...f, resumeText: e.target.value }))}
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Your resume is analyzed by AI to compute a precise match score for this role.
                    </p>
                  </CardContent>
                </Card>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full font-mono gap-2 text-base"
                  disabled={stage !== "form"}
                >
                  <Send size={16} /> Submit Application & Get AI Score
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  By submitting, your profile will be analyzed by AI and shared with the hiring team at {job.company}.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
