import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetDashboardStats, useGetRecentActivity, useGetTopCandidates, useGetScoreDistribution } from "@workspace/api-client-react";
import { Activity, Users, Briefcase, Target, ChevronRight, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/score-ring";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity({ limit: 10 });
  const { data: topCandidates, isLoading: topLoading } = useGetTopCandidates({ limit: 5 });
  const { data: scoreDist, isLoading: distLoading } = useGetScoreDistribution();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-mono text-primary">INTELLIGENCE OVERVIEW</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">Platform Status & Metrics</p>
        </div>
        {stats && (
          <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20 gap-2 px-3 py-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            QUEUE SIZE: {stats.analysisQueueSize}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="TOTAL JOBS"
          value={stats?.totalJobs}
          subValue={`${stats?.openJobs} OPEN`}
          icon={Briefcase}
          loading={statsLoading}
        />
        <StatCard
          title="CANDIDATES ANALYZED"
          value={stats?.analyzedCandidates}
          subValue={`${stats?.totalCandidates} TOTAL`}
          icon={Activity}
          loading={statsLoading}
        />
        <StatCard
          title="AVG. AI SCORE"
          value={stats?.avgScore ? Math.round(stats.avgScore) : undefined}
          subValue="ACROSS ALL JOBS"
          icon={Target}
          loading={statsLoading}
        />
        <StatCard
          title="SHORTLISTED"
          value={stats?.shortlistedCandidates}
          subValue="HIGH CONFIDENCE"
          icon={Users}
          loading={statsLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Candidate Score Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pl-0 h-[300px]">
            {distLoading ? (
              <Skeleton className="w-full h-full" />
            ) : scoreDist && scoreDist.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDist} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '4px' }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground font-mono text-sm">
                NO DATA AVAILABLE
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Top Candidates</CardTitle>
            <Link href="/candidates" className="text-xs font-mono text-primary hover:text-primary/80 transition-colors">
              VIEW ALL
            </Link>
          </CardHeader>
          <CardContent>
            {topLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : topCandidates?.length ? (
              <div className="space-y-4">
                {topCandidates.map(candidate => (
                  <Link key={candidate.id} href={`/candidates/${candidate.id}`}>
                    <div className="flex items-center gap-4 p-3 rounded-md border border-border/30 bg-background/50 hover:bg-accent/50 hover:border-primary/30 transition-all cursor-pointer group">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0">
                        {Math.round(candidate.overallScore || 0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{candidate.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{candidate.jobId ? `Job #${candidate.jobId}` : 'General Pool'}</p>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground font-mono">NO TOP CANDIDATES</div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentActivity?.length ? (
              <div className="space-y-4">
                {recentActivity.map((activity, i) => (
                  <div key={activity.id} className="flex items-start gap-4 relative">
                    {i !== recentActivity.length - 1 && (
                      <div className="absolute top-6 bottom-[-16px] left-3.5 w-px bg-border"></div>
                    )}
                    <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 border border-border z-10">
                      <Activity size={12} className="text-muted-foreground" />
                    </div>
                    <div className="flex-1 py-1">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                        <p className="text-sm">
                          <span className="font-medium text-foreground">{activity.description}</span>
                          {activity.candidateName && <span className="text-primary ml-1">{activity.candidateName}</span>}
                          {activity.jobTitle && <span className="text-muted-foreground ml-1">for {activity.jobTitle}</span>}
                          {activity.score && <span className="font-mono text-emerald-400 ml-1">Score: {activity.score}</span>}
                        </p>
                        <span className="text-xs text-muted-foreground font-mono shrink-0">
                          {format(new Date(activity.createdAt), "MMM d, HH:mm")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground font-mono">NO RECENT ACTIVITY</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, subValue, icon: Icon, loading }: { title: string, value?: number, subValue?: string, icon: any, loading: boolean }) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">{title}</p>
          <div className="p-2 bg-secondary rounded-md">
            <Icon size={16} className="text-primary" />
          </div>
        </div>
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          <div>
            <h3 className="text-3xl font-bold tracking-tight font-mono">{value !== undefined ? value.toLocaleString() : '0'}</h3>
            {subValue && <p className="text-xs text-muted-foreground mt-1 font-mono uppercase">{subValue}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
