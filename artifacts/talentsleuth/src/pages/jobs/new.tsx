import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateJob, getListJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, X } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function JobNew() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createJob = useCreateJob();

  const [form, setForm] = useState({
    title: "",
    company: "",
    department: "",
    location: "",
    jobType: "full-time" as "full-time" | "part-time" | "contract" | "remote",
    description: "",
    requirements: "",
    experienceYears: 0,
    salaryMin: "" as string | number,
    salaryMax: "" as string | number,
    status: "open" as "open" | "draft",
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createJob.mutate({
      data: {
        ...form,
        skills,
        experienceYears: Number(form.experienceYears),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
      },
    }, {
      onSuccess: (job) => {
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        toast({ title: "Job created successfully" });
        navigate(`/jobs/${job.id}`);
      },
      onError: () => {
        toast({ title: "Failed to create job", variant: "destructive" });
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild size="sm" className="font-mono gap-2 text-muted-foreground">
          <Link href="/jobs"><ArrowLeft size={14} /> BACK</Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono text-primary">NEW REQUISITION</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">Define job requirements</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Basic Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Job Title *</Label>
                <Input className="font-mono bg-background/50" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Company *</Label>
                <Input className="font-mono bg-background/50" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Department *</Label>
                <Input className="font-mono bg-background/50" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Location *</Label>
                <Input className="font-mono bg-background/50" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Job Type</Label>
                <Select value={form.jobType} onValueChange={v => setForm(f => ({ ...f, jobType: v as "full-time" | "part-time" | "contract" | "remote" }))}>
                  <SelectTrigger className="font-mono bg-background/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-Time</SelectItem>
                    <SelectItem value="part-time">Part-Time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Experience (years)</Label>
                <Input className="font-mono bg-background/50" type="number" min={0} value={form.experienceYears} onChange={e => setForm(f => ({ ...f, experienceYears: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Salary Min ($)</Label>
                <Input className="font-mono bg-background/50" type="number" placeholder="Optional" value={form.salaryMin} onChange={e => setForm(f => ({ ...f, salaryMin: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Salary Max ($)</Label>
                <Input className="font-mono bg-background/50" type="number" placeholder="Optional" value={form.salaryMax} onChange={e => setForm(f => ({ ...f, salaryMax: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as "open" | "draft" }))}>
                <SelectTrigger className="font-mono bg-background/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                className="font-mono bg-background/50"
                placeholder="Add a required skill..."
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
              />
              <Button type="button" variant="outline" onClick={addSkill} className="font-mono gap-2 shrink-0">
                <Plus size={14} /> Add
              </Button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <span key={skill} className="flex items-center gap-1 px-2 py-1 rounded bg-primary/10 text-primary text-xs font-mono border border-primary/20">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-destructive"><X size={12} /></button>
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Job Description *</Label>
              <Textarea className="font-mono bg-background/50 min-h-[120px]" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Requirements *</Label>
              <Textarea className="font-mono bg-background/50 min-h-[120px]" value={form.requirements} onChange={e => setForm(f => ({ ...f, requirements: e.target.value }))} required />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" className="font-mono" disabled={createJob.isPending}>
            {createJob.isPending ? "CREATING..." : "CREATE REQUISITION"}
          </Button>
          <Button type="button" variant="outline" asChild className="font-mono">
            <Link href="/jobs">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
