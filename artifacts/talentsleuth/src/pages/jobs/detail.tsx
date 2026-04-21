import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import {
  useGetJob,
  useGetJobCandidates,
  useUpdateJob,
  useDeleteJob,
  getListJobsQueryKey,
  getGetJobQueryKey,
  getGetJobCandidatesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, MapPin, Clock, Users, Briefcase, Star, ChevronRight, PlusCircle, Trash2 } from "lucide-react";
import { ScoreRing } from "@/components/ui/score-ring";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function candidateStatusColor(status: string) {
  switch (status) {
    case "pending": return "bg-muted text-muted-foreground";
    case "analyzed": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "shortlisted": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "rejected": return "bg-red-500/20 text-red-400 border-red-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function JobDetail() {
  const { id } = useParams();
  const jobId = Number(id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: job, isLoading: jobLoading } = useGetJob(jobId);
  const { data: candidates, isLoading: candidatesLoading } = useGetJobCandidates(jobId, {
    status: statusFilter !== "all" ? (statusFilter as "pending" | "analyzed" | "shortlisted" | "rejected") : undefined,
    sortBy: "score",
  });

  const deleteJob = useDeleteJob();

  const handleDelete = () => {
    deleteJob.mutate({ id: jobId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        toast({ title: "Job deleted" });
        navigate("/jobs");
      },
    });
  };

  if (jobLoading) {
    return <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-muted-foreground">Job not found</p>
        <Button asChild className="mt-4 font-mono" variant="outline"><Link href="/jobs">Back to Jobs</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild size="sm" className="font-mono gap-2 text-muted-foreground">
            <Link href="/jobs"><ArrowLeft size={14} /> JOBS</Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight font-mono text-primary">{job.title}</h1>
              <Badge variant="outline" className={`font-mono text-xs ${job.status === "open" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}`}>
                {job.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-mono mt-1">{job.company} — {job.department}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="font-mono gap-2">
            <Link href={`/candidates/new`}><PlusCircle size={14} /> ADD CANDIDATE</Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="font-mono text-muted-foreground gap-2 hover:text-destructive">
                <Trash2 size={14} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-mono">Delete this job?</AlertDialogTitle>
                <AlertDialogDescription>This will permanently remove the job and all associated candidates.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-mono">Cancel</AlertDialogCancel>
                <AlertDialogAction className="font-mono" onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm font-mono">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin size={14} className="text-primary" />
                <span>{job.location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock size={14} className="text-primary" />
                <span>{job.jobType}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users size={14} className="text-primary" />
                <span>{job.candidateCount} candidates</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Star size={14} className="text-primary" />
                <span>{job.experienceYears}+ years exp</span>
              </div>
              {(job.salaryMin || job.salaryMax) && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase size={14} className="text-primary" />
                  <span>${job.salaryMin?.toLocaleString()} – ${job.salaryMax?.toLocaleString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {job.skills.length > 0 && (
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Required Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map(skill => (
                    <span key={skill} className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono border border-primary/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
              Candidates ({candidates?.length ?? 0})
            </h2>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 font-mono text-xs bg-card/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="analyzed">Analyzed</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {candidatesLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : candidates?.length === 0 ? (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="py-10 text-center">
                <Users className="mx-auto mb-3 text-muted-foreground" size={28} />
                <p className="font-mono text-sm text-muted-foreground">No candidates yet</p>
                <Button asChild className="mt-3 font-mono" size="sm">
                  <Link href="/candidates/new">Submit First Candidate</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {candidates?.map((candidate, idx) => (
                <Link key={candidate.id} href={`/candidates/${candidate.id}`}>
                  <Card className="border-border/50 bg-card/50 backdrop-blur hover:border-primary/40 transition-all cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-mono text-xs text-primary font-bold">
                          #{idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-semibold text-sm group-hover:text-primary transition-colors">{candidate.name}</span>
                            <Badge variant="outline" className={`font-mono text-xs ${candidateStatusColor(candidate.status)}`}>
                              {candidate.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">{candidate.email}</p>
                          {candidate.extractedSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {candidate.extractedSkills.slice(0, 4).map(s => (
                                <span key={s} className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {candidate.overallScore != null ? (
                          <ScoreRing score={candidate.overallScore} size={52} />
                        ) : (
                          <div className="w-13 h-13 flex items-center justify-center">
                            <span className="text-xs font-mono text-muted-foreground">N/A</span>
                          </div>
                        )}
                        <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
