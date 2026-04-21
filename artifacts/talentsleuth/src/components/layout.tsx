import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Briefcase, Users, FileText, PlusCircle, Activity, Globe } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

const recruiterNav = [
  { title: "Intelligence Briefing", url: "/dashboard", icon: LayoutDashboard },
  { title: "Job Requisitions", url: "/jobs", icon: Briefcase },
  { title: "New Requisition", url: "/jobs/new", icon: PlusCircle },
  { title: "Candidate Dossiers", url: "/candidates", icon: Users },
  { title: "Submit Candidate", url: "/candidates/new", icon: FileText },
];

const portalNav = [
  { title: "Public Job Portal", url: "/portal", icon: Globe },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground font-sans">
        <Sidebar variant="inset">
          <SidebarHeader className="p-4 border-b border-border/50">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-mono font-bold">
                <Activity size={18} />
              </div>
              <span className="font-mono font-bold text-sm tracking-widest text-primary uppercase">
                TalentSleuth<span className="text-muted-foreground">.AI</span>
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="font-mono text-xs text-muted-foreground uppercase tracking-widest mt-4">
                Command Center
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {recruiterNav.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.url || (item.url !== "/dashboard" && location.startsWith(item.url))}
                        className="font-mono text-sm tracking-wide"
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon size={16} />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
                Job Portal
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {portalNav.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location.startsWith(item.url)}
                        className="font-mono text-sm tracking-wide"
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon size={16} />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <header className="h-16 border-b border-border/50 flex items-center px-4 bg-background/80 backdrop-blur sticky top-0 z-10 shrink-0">
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-mono">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-primary">SYSTEM ONLINE</span>
              </div>
            </div>
          </header>
          <div className="flex-1 overflow-auto p-6 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </div>
        </main>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
