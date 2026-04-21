import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import {
  BrainCircuit,
  ShieldCheck,
  BarChart3,
  Users,
  Briefcase,
  ChevronRight,
  Github,
  Linkedin,
  Target,
  Zap,
  CheckCircle2,
  Search,
  Send,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Resume Analysis",
    description:
      "Semantic understanding of resumes and job descriptions using GPT-4. Extracts skills, experience, and education to compute precise match scores.",
  },
  {
    icon: ShieldCheck,
    title: "Profile Verification",
    description:
      "Automatically verifies GitHub activity, LinkedIn presence, and portfolio links — surfacing candidates who show, not just tell.",
  },
  {
    icon: Target,
    title: "Holistic Scoring",
    description:
      "Four-dimensional scoring across skills match, experience, education, and verified professional presence. No black boxes.",
  },
  {
    icon: BarChart3,
    title: "Recruiter Dashboard",
    description:
      "Ranked candidate lists per job, score distribution charts, and real-time intelligence briefings — all in one place.",
  },
];

const scores = [
  { name: "Sarah Chen", role: "Senior Frontend Eng.", score: 92, color: "text-emerald-400" },
  { name: "Priya Patel", role: "Full Stack Developer", score: 88, color: "text-emerald-400" },
  { name: "David Kim", role: "Mobile Developer", score: 85, color: "text-primary" },
  { name: "Marcus Johnson", role: "Frontend Engineer", score: 74, color: "text-amber-400" },
];

const metrics = [
  { value: "4x", label: "Faster screening" },
  { value: "92%", label: "Score accuracy" },
  { value: "< 30s", label: "Per candidate" },
];

function ScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${color === "text-emerald-400" ? "bg-emerald-400" : color === "text-primary" ? "bg-cyan-400" : "bg-amber-400"}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

export default function Landing() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-mono overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/5 bg-background/80 backdrop-blur flex items-center px-6 md:px-12 gap-4">
        <div className="flex items-center gap-2 mr-auto">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
            <BrainCircuit size={14} className="text-primary-foreground" />
          </div>
          <span className="font-bold text-sm tracking-widest text-primary uppercase">
            TalentSleuth<span className="text-muted-foreground">.AI</span>
          </span>
        </div>
        <Button asChild variant="ghost" size="sm" className="font-mono text-muted-foreground hover:text-foreground hidden sm:inline-flex">
          <Link href="/portal">Browse Jobs</Link>
        </Button>
        <Button asChild variant="ghost" size="sm" className="font-mono text-muted-foreground hover:text-foreground">
          <Link href="/dashboard">Recruiter Login</Link>
        </Button>
        <Button asChild size="sm" className="font-mono gap-1.5">
          <Link href="/portal">Find Jobs <ChevronRight size={14} /></Link>
        </Button>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-24 px-6 md:px-12 max-w-6xl mx-auto relative">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono mb-8">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
            </span>
            AI-Powered Recruitment Intelligence
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
            <span className="text-foreground">Hire with</span>{" "}
            <span className="text-primary">AI precision,</span>
            <br />
            <span className="text-foreground">not gut feeling.</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            TalentSleuth connects job seekers with great companies — and gives recruiters AI-powered
            scoring so both sides get a fair, transparent match.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button asChild size="lg" className="font-mono gap-2 px-8 text-base">
              <Link href="/portal">
                <Search size={16} /> Browse Open Jobs
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-mono gap-2 px-8 text-base border-border/60 text-muted-foreground hover:text-foreground">
              <Link href="/dashboard">
                Recruiter Dashboard <ChevronRight size={16} />
              </Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-10 mt-16 pt-10 border-t border-border/30">
            {metrics.map((m) => (
              <div key={m.label} className="text-center">
                <p className="text-3xl font-bold text-primary">{m.value}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual audience split */}
      <section className="py-16 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Job seekers */}
          <div className="relative rounded-2xl border border-primary/20 bg-primary/5 p-8 overflow-hidden group hover:border-primary/40 transition-all duration-300">
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono mb-5">
                <Users size={10} /> For Job Seekers
              </div>
              <h2 className="text-2xl font-bold mb-3">Find your next role.<br />Get AI-matched instantly.</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                Browse open positions, submit your resume, and receive an instant AI match score with
                a breakdown of your strengths and areas to highlight — before the recruiter even looks.
              </p>
              <ul className="space-y-2 mb-7">
                {[
                  "Browse real open jobs from companies",
                  "Submit resume + GitHub / LinkedIn",
                  "Get instant AI match score & feedback",
                  "Know where you stand before the interview",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 size={13} className="text-primary mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild className="font-mono gap-2">
                <Link href="/portal">
                  <Search size={14} /> Browse Open Jobs <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Recruiters */}
          <div className="relative rounded-2xl border border-border/50 bg-card/40 p-8 overflow-hidden group hover:border-border transition-all duration-300">
            <div className="absolute top-0 right-0 w-48 h-48 bg-card/50 rounded-full blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border/60 bg-muted/20 text-muted-foreground text-xs font-mono mb-5">
                <Briefcase size={10} /> For Recruiters
              </div>
              <h2 className="text-2xl font-bold mb-3">Post jobs, rank candidates,<br />hire with confidence.</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                Create job requisitions, receive applications from job seekers, and let AI do the heavy lifting —
                ranking every candidate on skills, experience, education, and verified profile signals.
              </p>
              <ul className="space-y-2 mb-7">
                {[
                  "Create jobs and define requirements",
                  "Receive applications through the portal",
                  "AI ranks every candidate automatically",
                  "Verify GitHub, LinkedIn, and portfolios",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 size={13} className="text-muted-foreground mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="font-mono gap-2">
                <Link href="/dashboard">
                  Open Recruiter Dashboard <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento */}
      <section className="py-20 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Platform Capabilities</p>
          <h2 className="text-3xl md:text-4xl font-bold">AI that works for everyone</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="relative rounded-xl border border-border/50 bg-card/40 backdrop-blur p-7 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <f.icon size={18} className="text-primary" />
              </div>
              <h3 className="font-bold text-base mb-2 tracking-wide">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Preview Panel */}
      <section className="py-20 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="rounded-2xl border border-border/50 bg-card/30 backdrop-blur overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border/40 bg-card/50">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
            <span className="ml-3 text-xs text-muted-foreground font-mono">talentsleuth.ai — Recruiter Intelligence Dashboard</span>
          </div>

          <div className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-xs uppercase text-muted-foreground tracking-widest mb-1">Senior Frontend Engineer</p>
              <h3 className="text-xl font-bold mb-2">Acme Corp</h3>
              <p className="text-sm text-muted-foreground mb-6">4 candidates ranked by AI</p>

              <div className="space-y-4">
                {scores.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-full border border-border/50 flex items-center justify-center text-xs text-muted-foreground shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-semibold">{c.name}</span>
                        <span className={`text-sm font-bold font-mono ${c.color}`}>{c.score}</span>
                      </div>
                      <ScoreBar score={c.score} color={c.color} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-border/40 rounded-xl bg-background/50 p-6">
              <div className="flex items-center gap-2 mb-4">
                <BrainCircuit size={16} className="text-primary" />
                <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">AI Intelligence Brief</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center font-bold text-primary mb-3">
                92
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                Sarah is an exceptional match for this Senior Frontend Engineer role, bringing 7+ years of React/TypeScript expertise. Her open source contributions and mentorship background make her a standout candidate.
              </p>
              <div className="space-y-1.5">
                {["Expert-level React & TypeScript", "Proven architecture leadership", "Active OSS contributor (47 repos)"].map(s => (
                  <div key={s} className="flex items-start gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 size={11} className="mt-0.5 shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-4 pt-4 border-t border-border/30">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Github size={12} className="text-primary" />
                  github.com/sarahchen
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Linkedin size={12} className="text-primary" />
                  Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — two flows */}
      <section className="py-20 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Workflow</p>
          <h2 className="text-3xl md:text-4xl font-bold">Simple for everyone</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Job Seeker flow */}
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-primary mb-5 flex items-center gap-2">
              <Users size={12} /> Job Seeker Flow
            </p>
            <div className="space-y-4">
              {[
                { step: "01", icon: Search, title: "Browse Open Jobs", desc: "See all positions posted by companies through the public job portal." },
                { step: "02", icon: Send, title: "Submit Your Application", desc: "Fill in your details, paste your resume, and add your GitHub / LinkedIn." },
                { step: "03", icon: BrainCircuit, title: "Get Your AI Score", desc: "Instantly receive your match score, strengths, and areas to highlight." },
              ].map((item) => (
                <div key={item.step} className="relative p-5 rounded-xl border border-border/40 bg-card/30 flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <item.icon size={15} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm mb-1">{item.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="text-3xl font-bold text-primary/10 absolute top-3 right-4 select-none">{item.step}</div>
                </div>
              ))}
            </div>
            <Button asChild className="font-mono gap-2 mt-5">
              <Link href="/portal"><Search size={14} /> Browse Jobs</Link>
            </Button>
          </div>

          {/* Recruiter flow */}
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-5 flex items-center gap-2">
              <Briefcase size={12} /> Recruiter Flow
            </p>
            <div className="space-y-4">
              {[
                { step: "01", icon: Briefcase, title: "Post a Job", desc: "Define role requirements, skills, salary, and experience level on the dashboard." },
                { step: "02", icon: Users, title: "Applications Come In", desc: "Job seekers apply through the public portal. Each application is automatically queued for analysis." },
                { step: "03", icon: Zap, title: "Review Ranked Results", desc: "AI ranks all candidates by match score. Shortlist the best, reject the rest in one click." },
              ].map((item) => (
                <div key={item.step} className="relative p-5 rounded-xl border border-border/40 bg-card/30 flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-muted/40 border border-border/40 flex items-center justify-center shrink-0">
                    <item.icon size={15} className="text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm mb-1">{item.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="text-3xl font-bold text-white/5 absolute top-3 right-4 select-none">{item.step}</div>
                </div>
              ))}
            </div>
            <Button asChild variant="outline" className="font-mono gap-2 mt-5">
              <Link href="/dashboard">Recruiter Dashboard <ChevronRight size={14} /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="relative rounded-2xl border border-primary/20 bg-primary/5 p-12 md:p-16 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.08),transparent_70%)]" />
          <div className="relative">
            <p className="text-xs uppercase tracking-widest text-primary mb-3">Ready?</p>
            <h2 className="text-3xl md:text-5xl font-bold mb-5">The smarter way to hire and apply</h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-8">
              Whether you are looking for a job or looking to fill one, TalentSleuth gives you AI-powered
              insight from the very first interaction.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild size="lg" className="font-mono gap-2 px-8">
                <Link href="/portal"><Search size={16} /> Browse Jobs</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="font-mono gap-2 px-8 border-border/60">
                <Link href="/dashboard">Recruiter Access <ChevronRight size={16} /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <BrainCircuit size={12} className="text-primary-foreground" />
            </div>
            <span className="font-bold text-xs tracking-widest text-primary uppercase">
              TalentSleuth<span className="text-muted-foreground">.AI</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <Link href="/portal" className="hover:text-foreground transition-colors">Job Portal</Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Recruiter Login</Link>
          </div>
          <p className="text-xs text-muted-foreground">AI-Powered Recruitment Intelligence Platform</p>
        </div>
      </footer>
    </div>
  );
}
