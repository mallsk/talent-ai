import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import JobsList from "@/pages/jobs/index";
import JobNew from "@/pages/jobs/new";
import JobDetail from "@/pages/jobs/detail";
import CandidatesList from "@/pages/candidates/index";
import CandidateNew from "@/pages/candidates/new";
import CandidateDetail from "@/pages/candidates/detail";
import JobPortal from "@/pages/portal/index";
import ApplyJob from "@/pages/portal/apply";

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/jobs" component={JobsList} />
        <Route path="/jobs/new" component={JobNew} />
        <Route path="/jobs/:id" component={JobDetail} />
        <Route path="/candidates" component={CandidatesList} />
        <Route path="/candidates/new" component={CandidateNew} />
        <Route path="/candidates/:id" component={CandidateDetail} />
        <Route path="/candidates/:id/analyze" component={CandidateDetail} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/portal" component={JobPortal} />
      <Route path="/portal/:jobId" component={ApplyJob} />
      <Route component={AppRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
      </TooltipProvider>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
