import { useState } from "react";
import { Link } from "wouter";
import { useListCandidates } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Plus, ChevronRight, Github, Linkedin } from "lucide-react";
import { ScoreRing } from "@/components/ui/score-ring";

function statusColor(status: string) {
  switch (status) {
    case "pending": return "bg-muted text-muted-foreground border-border";
    case "analyzed": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "shortlisted": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "rejected": return "bg-red-500/20 text-red-400 border-red-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function CandidatesList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const { data: candidates, isLoading } = useListCandidates({
    search: search || undefined,
    status: status !== "all" ? (status as "pending" | "analyzed" | "shortlisted" | "rejected") : undefined,
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono text-primary">CANDIDATE DOSSIERS</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">
            {candidates?.length ?? 0} Records on File
          </p>
        </div>
        <Button asChild className="font-mono gap-2">
          <Link href="/candidates/new"><Plus size={16} /> SUBMIT CANDIDATE</Link>
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search candidates..."
            className="pl-9 font-mono text-sm bg-card/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40 font-mono text-sm bg-card/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="analyzed">Analyzed</SelectItem>
            <SelectItem value="shortlisted">Shortlisted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : (
        <div className="grid gap-3">
          {!candidates?.length && (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="py-16 text-center">
                <Users className="mx-auto mb-4 text-muted-foreground" size={32} />
                <p className="font-mono text-muted-foreground text-sm">No candidates found</p>
                <Button asChild className="mt-4 font-mono" size="sm">
                  <Link href="/candidates/new">Submit First Candidate</Link>
                </Button>
              </CardContent>
            </Card>
          )}
          {candidates?.map((candidate) => (
            <Link key={candidate.id} href={`/candidates/${candidate.id}`}>
              <Card className="border-border/50 bg-card/50 backdrop-blur hover:border-primary/40 transition-all cursor-pointer group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-mono font-semibold text-sm group-hover:text-primary transition-colors">{candidate.name}</span>
                        <Badge variant="outline" className={`font-mono text-xs ${statusColor(candidate.status)}`}>
                          {candidate.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">{candidate.email}{candidate.location ? ` · ${candidate.location}` : ""}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        {candidate.githubVerified && <Github size={12} className="text-primary" />}
                        {candidate.linkedinVerified && <Linkedin size={12} className="text-primary" />}
                        {candidate.extractedSkills.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {candidate.extractedSkills.slice(0, 3).map(s => (
                              <span key={s} className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                                {s}
                              </span>
                            ))}
                            {candidate.extractedSkills.length > 3 && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                                +{candidate.extractedSkills.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {candidate.overallScore != null ? (
                        <ScoreRing score={candidate.overallScore} size={50} />
                      ) : (
                        <div className="w-[50px] h-[50px] flex items-center justify-center rounded-full border border-border/50">
                          <span className="text-xs font-mono text-muted-foreground">—</span>
                        </div>
                      )}
                      <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
