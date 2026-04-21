import { useState } from "react";
import { useParams, Link } from "wouter";
import {
  useGetCandidate,
  useAnalyzeCandidate,
  useVerifyCandidateProfile,
  useUpdateCandidate,
  useDeleteCandidate,
  getGetCandidateQueryKey,
  getListCandidatesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft, Github, Linkedin, Globe, BrainCircuit, ShieldCheck,
  ThumbsUp, ThumbsDown, CheckCircle2, XCircle, Loader2, Trash2,
} from "lucide-react";
import { ScoreRing } from "@/components/ui/score-ring";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLocation } from "wouter";

function statusColor(status: string) {
  switch (status) {
    case "pending": return "bg-muted text-muted-foreground border-border";
    case "analyzed": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "shortlisted": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "rejected": return "bg-red-500/20 text-red-400 border-red-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

function ScoreBar({ label, score }: { label: string; score: number | null | undefined }) {
  const val = score ?? 0;
  const color = val >= 80 ? "bg-emerald-500" : val >= 60 ? "bg-primary" : val >= 40 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-muted-foreground uppercase">{label}</span>
        <span className={`font-bold ${val >= 80 ? "text-emerald-400" : val >= 60 ? "text-primary" : val >= 40 ? "text-yellow-400" : "text-red-400"}`}>
          {score != null ? score : "—"}
        </span>
      </div>
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${val}%` }}
        />
      </div>
    </div>
  );
}

export default function CandidateDetail() {
  const { id } = useParams();
  const candidateId = Number(id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [notes, setNotes] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState(false);

  const { data: candidate, isLoading } = useGetCandidate(candidateId, {
    query: { enabled: !!candidateId },
  });

  const analyzeCandidate = useAnalyzeCandidate();
  const verifyProfile = useVerifyCandidateProfile();
  const updateCandidate = useUpdateCandidate();
  const deleteCandidate = useDeleteCandidate();

  const handleAnalyze = () => {
    if (!candidate) return;
    analyzeCandidate.mutate(
      { id: candidateId, data: { jobId: candidate.jobId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(candidateId) });
          queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          toast({ title: "AI analysis complete" });
        },
        onError: () => toast({ title: "Analysis failed", variant: "destructive" }),
      }
    );
  };

  const handleVerify = () => {
    verifyProfile.mutate(
      { id: candidateId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(candidateId) });
          toast({ title: "Profile verification complete" });
        },
        onError: () => toast({ title: "Verification failed", variant: "destructive" }),
      }
    );
  };

  const handleStatus = (status: "shortlisted" | "rejected") => {
    updateCandidate.mutate(
      { id: candidateId, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(candidateId) });
          queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          toast({ title: status === "shortlisted" ? "Candidate shortlisted" : "Candidate rejected" });
        },
      }
    );
  };

  const handleSaveNotes = () => {
    updateCandidate.mutate(
      { id: candidateId, data: { recruiterNotes: notes ?? "" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCandidateQueryKey(candidateId) });
          setEditingNotes(false);
          toast({ title: "Notes saved" });
        },
      }
    );
  };

  const handleDelete = () => {
    deleteCandidate.mutate({ id: candidateId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
        toast({ title: "Candidate removed" });
        navigate("/candidates");
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64" />
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-muted-foreground">Candidate not found</p>
        <Button asChild className="mt-4 font-mono" variant="outline"><Link href="/candidates">Back to Candidates</Link></Button>
      </div>
    );
  }

  const hasAnalysis = candidate.status === "analyzed" || candidate.status === "shortlisted";
  const currentNotes = notes !== null ? notes : (candidate.recruiterNotes ?? "");

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild size="sm" className="font-mono gap-2 text-muted-foreground">
            <Link href="/candidates"><ArrowLeft size={14} /> DOSSIERS</Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight font-mono text-primary">{candidate.name}</h1>
              <Badge variant="outline" className={`font-mono text-xs ${statusColor(candidate.status)}`}>
                {candidate.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-mono mt-1">{candidate.email}{candidate.location ? ` · ${candidate.location}` : ""}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            className="font-mono gap-2"
            onClick={handleAnalyze}
            disabled={analyzeCandidate.isPending}
          >
            {analyzeCandidate.isPending ? <Loader2 size={14} className="animate-spin" /> : <BrainCircuit size={14} />}
            {analyzeCandidate.isPending ? "ANALYZING..." : "AI ANALYZE"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="font-mono gap-2"
            onClick={handleVerify}
            disabled={verifyProfile.isPending}
          >
            {verifyProfile.isPending ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            VERIFY PROFILES
          </Button>
          {candidate.status !== "shortlisted" && (
            <Button
              size="sm"
              className="font-mono gap-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30"
              variant="ghost"
              onClick={() => handleStatus("shortlisted")}
              disabled={updateCandidate.isPending}
            >
              <ThumbsUp size={14} /> SHORTLIST
            </Button>
          )}
          {candidate.status !== "rejected" && (
            <Button
              size="sm"
              variant="ghost"
              className="font-mono gap-2 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
              onClick={() => handleStatus("rejected")}
              disabled={updateCandidate.isPending}
            >
              <ThumbsDown size={14} /> REJECT
            </Button>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="ghost" className="font-mono text-muted-foreground gap-2 hover:text-destructive">
                <Trash2 size={14} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-mono">Remove candidate?</AlertDialogTitle>
                <AlertDialogDescription>This will permanently remove this candidate and all analysis data.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-mono">Cancel</AlertDialogCancel>
                <AlertDialogAction className="font-mono" onClick={handleDelete}>Remove</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — score + verification */}
        <div className="space-y-4">
          {hasAnalysis && (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Overall Score</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <ScoreRing score={candidate.overallScore ?? 0} size={100} />
                <div className="w-full space-y-3">
                  <ScoreBar label="Skills Match" score={candidate.skillsScore} />
                  <ScoreBar label="Experience" score={candidate.experienceScore} />
                  <ScoreBar label="Education" score={candidate.educationScore} />
                  <ScoreBar label="Profile Verify" score={candidate.profileVerificationScore} />
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Professional Profiles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {candidate.githubUrl ? (
                <div className="flex items-center gap-2">
                  <Github size={14} className={candidate.githubVerified ? "text-primary" : "text-muted-foreground"} />
                  <a href={candidate.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono hover:text-primary transition-colors truncate">
                    {candidate.githubUrl.replace("https://", "")}
                  </a>
                  {candidate.githubVerified
                    ? <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                    : <XCircle size={12} className="text-muted-foreground shrink-0" />
                  }
                  {candidate.githubRepoCount != null && (
                    <span className="text-xs font-mono text-muted-foreground shrink-0">{candidate.githubRepoCount} repos</span>
                  )}
                </div>
              ) : (
                <p className="text-xs font-mono text-muted-foreground flex items-center gap-2"><Github size={14} /> No GitHub provided</p>
              )}
              {candidate.linkedinUrl ? (
                <div className="flex items-center gap-2">
                  <Linkedin size={14} className={candidate.linkedinVerified ? "text-primary" : "text-muted-foreground"} />
                  <a href={candidate.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono hover:text-primary transition-colors truncate">
                    {candidate.linkedinUrl.replace("https://", "")}
                  </a>
                  {candidate.linkedinVerified
                    ? <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                    : <XCircle size={12} className="text-muted-foreground shrink-0" />
                  }
                </div>
              ) : (
                <p className="text-xs font-mono text-muted-foreground flex items-center gap-2"><Linkedin size={14} /> No LinkedIn provided</p>
              )}
              {candidate.portfolioUrl && (
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-primary" />
                  <a href={candidate.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono hover:text-primary transition-colors truncate">
                    {candidate.portfolioUrl.replace("https://", "")}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {candidate.extractedSkills.length > 0 && (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Extracted Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.extractedSkills.map(skill => (
                    <span key={skill} className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono border border-primary/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column — AI analysis + resume */}
        <div className="lg:col-span-2 space-y-4">
          {hasAnalysis && candidate.aiSummary && (
            <Card className="border-border/50 bg-card/50 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <BrainCircuit size={14} className="text-primary" /> AI Intelligence Brief
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">{candidate.aiSummary}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {candidate.aiStrengths.length > 0 && (
                    <div>
                      <p className="font-mono text-xs uppercase text-emerald-400 mb-2">Strengths</p>
                      <ul className="space-y-1">
                        {candidate.aiStrengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <CheckCircle2 size={12} className="text-emerald-400 mt-0.5 shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {candidate.aiWeaknesses.length > 0 && (
                    <div>
                      <p className="font-mono text-xs uppercase text-red-400 mb-2">Gaps</p>
                      <ul className="space-y-1">
                        {candidate.aiWeaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <XCircle size={12} className="text-red-400 mt-0.5 shrink-0" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {candidate.status === "pending" && (
            <Card className="border-border/50 bg-card/50 backdrop-blur border-dashed">
              <CardContent className="py-10 text-center">
                <BrainCircuit className="mx-auto mb-3 text-primary" size={28} />
                <p className="font-mono text-sm text-muted-foreground">No AI analysis yet</p>
                <p className="font-mono text-xs text-muted-foreground mt-1">Click "AI ANALYZE" to run semantic analysis and scoring</p>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Recruiter Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {editingNotes ? (
                <>
                  <Textarea
                    className="font-mono bg-background/50 text-sm min-h-[100px]"
                    value={currentNotes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Add internal notes about this candidate..."
                  />
                  <div className="flex gap-2">
                    <Button size="sm" className="font-mono" onClick={handleSaveNotes} disabled={updateCandidate.isPending}>
                      Save Notes
                    </Button>
                    <Button size="sm" variant="ghost" className="font-mono" onClick={() => { setEditingNotes(false); setNotes(null); }}>
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div
                  className="text-sm text-muted-foreground font-mono cursor-pointer hover:text-foreground transition-colors min-h-[60px] p-3 rounded border border-border/30 hover:border-border"
                  onClick={() => setEditingNotes(true)}
                >
                  {candidate.recruiterNotes || <span className="italic">Click to add recruiter notes...</span>}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Resume</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-auto bg-background/50 p-4 rounded border border-border/30">
                {candidate.resumeText}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
