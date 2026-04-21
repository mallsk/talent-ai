import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCreateCandidate, useListJobs, getListCandidatesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CandidateNew() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createCandidate = useCreateCandidate();
  const { data: jobs } = useListJobs({ status: "open" });

  const [form, setForm] = useState({
    jobId: "" as string | number,
    name: "",
    email: "",
    phone: "",
    location: "",
    resumeText: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.jobId) {
      toast({ title: "Please select a job", variant: "destructive" });
      return;
    }

    createCandidate.mutate({
      data: {
        ...form,
        jobId: Number(form.jobId),
        phone: form.phone || undefined,
        location: form.location || undefined,
        linkedinUrl: form.linkedinUrl || undefined,
        githubUrl: form.githubUrl || undefined,
        portfolioUrl: form.portfolioUrl || undefined,
      },
    }, {
      onSuccess: (candidate) => {
        queryClient.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
        toast({ title: "Candidate submitted successfully" });
        navigate(`/candidates/${candidate.id}`);
      },
      onError: () => {
        toast({ title: "Failed to submit candidate", variant: "destructive" });
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild size="sm" className="font-mono gap-2 text-muted-foreground">
          <Link href="/candidates"><ArrowLeft size={14} /> BACK</Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono text-primary">SUBMIT CANDIDATE</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">Add candidate for AI analysis</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Position</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Target Job *</Label>
              <Select value={String(form.jobId)} onValueChange={v => setForm(f => ({ ...f, jobId: v }))}>
                <SelectTrigger className="font-mono bg-background/50"><SelectValue placeholder="Select a job..." /></SelectTrigger>
                <SelectContent>
                  {jobs?.map(job => (
                    <SelectItem key={job.id} value={String(job.id)}>
                      {job.title} — {job.company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Personal Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Full Name *</Label>
                <Input className="font-mono bg-background/50" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Email *</Label>
                <Input className="font-mono bg-background/50" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Phone</Label>
                <Input className="font-mono bg-background/50" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label className="font-mono text-xs uppercase text-muted-foreground">Location</Label>
                <Input className="font-mono bg-background/50" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Professional Profiles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">LinkedIn URL</Label>
              <Input className="font-mono bg-background/50" placeholder="https://linkedin.com/in/..." value={form.linkedinUrl} onChange={e => setForm(f => ({ ...f, linkedinUrl: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">GitHub URL</Label>
              <Input className="font-mono bg-background/50" placeholder="https://github.com/..." value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Portfolio URL</Label>
              <Input className="font-mono bg-background/50" placeholder="https://..." value={form.portfolioUrl} onChange={e => setForm(f => ({ ...f, portfolioUrl: e.target.value }))} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Resume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              <Label className="font-mono text-xs uppercase text-muted-foreground">Resume Text *</Label>
              <Textarea
                className="font-mono bg-background/50 min-h-[200px] text-sm"
                placeholder="Paste the candidate's resume content here. Include work experience, education, skills, and any relevant achievements..."
                value={form.resumeText}
                onChange={e => setForm(f => ({ ...f, resumeText: e.target.value }))}
                required
              />
              <p className="text-xs text-muted-foreground font-mono">The AI will analyze this text to extract skills, experience, and calculate match scores.</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" className="font-mono" disabled={createCandidate.isPending}>
            {createCandidate.isPending ? "SUBMITTING..." : "SUBMIT CANDIDATE"}
          </Button>
          <Button type="button" variant="outline" asChild className="font-mono">
            <Link href="/candidates">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
