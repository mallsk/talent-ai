import { useState } from "react";
import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, MapPin, Clock, Users, Plus, Search, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function statusColor(status: string) {
  switch (status) {
    case "open": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "closed": return "bg-red-500/20 text-red-400 border-red-500/30";
    case "draft": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function JobsList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const { data: jobs, isLoading } = useListJobs({
    search: search || undefined,
    status: status !== "all" ? (status as "open" | "closed" | "draft") : undefined,
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono text-primary">JOB REQUISITIONS</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">
            {jobs?.length ?? 0} Active Postings
          </p>
        </div>
        <Button asChild className="font-mono gap-2">
          <Link href="/jobs/new"><Plus size={16} /> NEW REQUISITION</Link>
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search job titles..."
            className="pl-9 font-mono text-sm bg-card/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36 font-mono text-sm bg-card/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs?.length === 0 && (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="py-16 text-center">
                <Briefcase className="mx-auto mb-4 text-muted-foreground" size={32} />
                <p className="font-mono text-muted-foreground text-sm">No job requisitions found</p>
                <Button asChild className="mt-4 font-mono" size="sm">
                  <Link href="/jobs/new">Create First Job</Link>
                </Button>
              </CardContent>
            </Card>
          )}
          {jobs?.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <Card className="border-border/50 bg-card/50 backdrop-blur hover:border-primary/40 transition-all duration-200 cursor-pointer group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-mono font-semibold text-foreground group-hover:text-primary transition-colors">
                          {job.title}
                        </h3>
                        <Badge className={`font-mono text-xs ${statusColor(job.status)}`} variant="outline">
                          {job.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 font-mono">{job.company} — {job.department}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono flex-wrap">
                        <span className="flex items-center gap-1"><MapPin size={12} />{job.location}</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{job.jobType}</span>
                        <span className="flex items-center gap-1"><Users size={12} />{job.candidateCount} candidates</span>
                        <span className="flex items-center gap-1">{job.experienceYears}+ yrs exp</span>
                      </div>
                      {job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {job.skills.slice(0, 5).map((skill) => (
                            <span key={skill} className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono border border-primary/20">
                              {skill}
                            </span>
                          ))}
                          {job.skills.length > 5 && (
                            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-mono">
                              +{job.skills.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors mt-1 shrink-0" />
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
