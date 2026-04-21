import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BrainCircuit,
  MapPin,
  Clock,
  Star,
  Search,
  Briefcase,
  ChevronRight,
  ArrowUpRight,
  DollarSign,
} from "lucide-react";

function jobTypeLabel(t: string) {
  const map: Record<string, string> = {
    "full-time": "Full-Time",
    "part-time": "Part-Time",
    contract: "Contract",
    remote: "Remote",
  };
  return map[t] ?? t;
}

export default function JobPortal() {
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const { data: jobs, isLoading } = useListJobs({ status: "open", search: search || undefined });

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
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="font-mono text-muted-foreground">
            <Link href="/dashboard">Recruiter Login</Link>
          </Button>
        </div>
      </nav>

      {/* Hero banner */}
      <div className="relative py-16 px-6 md:px-12 border-b border-border/30 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.06),transparent_60%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono mb-5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
            </span>
            AI-Powered Job Matching
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
            Find your next role.{" "}
            <span className="text-primary">Get AI-matched.</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-xl mb-8 leading-relaxed">
            Submit your resume and our AI instantly analyzes your fit, verifies your professional
            profiles, and gives you a transparent match score for every role you apply to.
          </p>

          <div className="relative max-w-xl">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-11 h-12 font-mono text-sm bg-card/50 border-border/60 focus:border-primary/50"
              placeholder="Search job titles, skills, or companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Job listings */}
      <div className="max-w-5xl mx-auto px-6 md:px-12 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
            {isLoading ? "Loading..." : `${jobs?.length ?? 0} Open Positions`}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-xl" />)}
          </div>
        ) : jobs?.length === 0 ? (
          <div className="text-center py-24">
            <Briefcase className="mx-auto mb-4 text-muted-foreground" size={36} />
            <p className="font-mono text-muted-foreground">No open positions right now</p>
            <p className="text-xs text-muted-foreground mt-1">Check back soon or clear your search</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs?.map((job) => (
              <Link key={job.id} href={`/portal/${job.id}`}>
                <div className="group rounded-xl border border-border/50 bg-card/40 backdrop-blur p-6 hover:border-primary/40 hover:bg-card/60 transition-all duration-200 cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <h2 className="font-bold text-base group-hover:text-primary transition-colors">
                          {job.title}
                        </h2>
                        <Badge variant="outline" className="font-mono text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                          OPEN
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {job.company} &mdash; {job.department}
                      </p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-primary" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={12} className="text-primary" />
                          {jobTypeLabel(job.jobType)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Star size={12} className="text-primary" />
                          {job.experienceYears}+ yrs experience
                        </span>
                        {(job.salaryMin || job.salaryMax) && (
                          <span className="flex items-center gap-1.5">
                            <DollarSign size={12} className="text-primary" />
                            {job.salaryMin ? `$${(job.salaryMin / 1000).toFixed(0)}k` : ""}
                            {job.salaryMin && job.salaryMax ? " – " : ""}
                            {job.salaryMax ? `$${(job.salaryMax / 1000).toFixed(0)}k` : ""}
                          </span>
                        )}
                      </div>
                      {job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {job.skills.slice(0, 6).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs border border-primary/20"
                            >
                              {skill}
                            </span>
                          ))}
                          {job.skills.length > 6 && (
                            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs">
                              +{job.skills.length - 6} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-3">
                      <ArrowUpRight
                        size={18}
                        className="text-muted-foreground group-hover:text-primary transition-colors"
                      />
                      <span className="text-xs font-mono text-muted-foreground">
                        {job.candidateCount} applied
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-6 md:px-12 mt-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <BrainCircuit size={12} className="text-primary-foreground" />
            </div>
            <span className="font-bold text-xs tracking-widest text-primary uppercase">
              TalentSleuth<span className="text-muted-foreground">.AI</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Powered by AI · Your resume is analyzed instantly</p>
        </div>
      </footer>
    </div>
  );
}
