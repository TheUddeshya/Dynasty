import { useDynastyData, getNodeColor } from "@/features/data/useDynastyData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useLocation } from "wouter";
import { ArrowLeft, Users, Network, ChevronRight, AlertCircle, Shield } from "lucide-react";

type FamilyPageProps = { params: { familyId: string } };

export function FamilyPage({ params }: FamilyPageProps) {
  const { familyId } = params;
  const [, setLocation] = useLocation();
  const { data, loading, error } = useDynastyData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 rounded-full border border-primary/20 animate-pulse-slow" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="text-sm text-destructive">{error ?? "Failed to load."}</p>
      </div>
    );
  }

  const family = data.familyById[familyId];
  if (!family) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
          <Network className="w-7 h-7 text-muted-foreground/40" />
        </div>
        <div>
          <h3 className="font-bold text-base">Family not found</h3>
          <p className="text-sm text-muted-foreground mt-1">This cluster doesn't exist in the database.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setLocation("/")}
          className="rounded-full border-white/8 bg-white/5 text-xs gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Explore
        </Button>
      </div>
    );
  }

  const members = data.peopleByFamilyId[family.id] ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-up">
      {/* Back */}
      <button onClick={() => window.history.back()}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      {/* ── Hero header ─────────────────────────────────── */}
      <div className="glass rounded-2xl relative overflow-hidden">
        <div className="h-0.5 w-full bg-gradient-to-r from-primary/80 via-primary/40 to-transparent" />
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full blur-[100px] pointer-events-none opacity-10 bg-primary" />

        <div className="relative p-7 flex flex-col sm:flex-row gap-6">
          {/* Icon */}
          <div className="w-20 h-20 rounded-2xl shrink-0 bg-gradient-to-br from-primary/40 to-primary/80 flex items-center justify-center border border-primary/30 shadow-xl">
            <Network className="w-9 h-9 text-white" />
          </div>

          <div className="flex-1 space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Family · Dynasty Cluster</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{family.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {members.length} member{members.length !== 1 ? "s" : ""} recorded in this cluster
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {family.domains.map(d => (
                <Badge key={d} variant="secondary"
                  className="text-xs h-6 px-2.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold">
                  {d}
                </Badge>
              ))}
              <Badge variant="secondary"
                className="text-xs h-6 px-2.5 rounded-full bg-white/6 text-muted-foreground border-white/8">
                {members.length} members
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Members main */}
        <div className="lg:col-span-2">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Members</span>
              <span className="ml-auto text-[10px] text-muted-foreground/60">{members.length} total</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 stagger">
              {members.map(m => {
                const c = getNodeColor(m.roles[0] || "");
                return (
                  <Link key={m.id} href={`/people/${m.id}`}
                    className="glass-hover flex items-center gap-3 p-3 rounded-xl border border-white/6 group animate-fade-up transition-all">
                    <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-sm font-black text-white"
                      style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${c} 60%)` }}>
                      {m.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{m.name}</div>
                      <div className="text-[10px] truncate mt-0.5 font-medium" style={{ color: c }}>
                        {m.roles[0] ?? "—"}
                      </div>
                      {m.bio && (
                        <div className="text-[10px] text-muted-foreground/60 line-clamp-1 mt-0.5">{m.bio}</div>
                      )}
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Explore button */}
          <Link href="/"
            className="glass glass-hover rounded-2xl p-5 flex items-center gap-3 group card-lift block">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Network className="w-4.5 h-4.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold">Explore Network</div>
              <div className="text-xs text-muted-foreground">Visualize cluster connections</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          {/* Editorial note */}
          <div className="glass rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Shield className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Editorial Policy</span>
            </div>
            <p className="text-xs text-muted-foreground/80 leading-relaxed">
              Relationships are restricted to verified family histories, marriages, and public business collaborations documented in credible media sources.
            </p>
          </div>

          {/* Stats */}
          <div className="glass rounded-2xl p-5 grid grid-cols-2 gap-4">
            <div>
              <div className="stat-num text-2xl text-foreground">{members.length}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wide">Members</div>
            </div>
            <div>
              <div className="stat-num text-2xl text-foreground">{family.domains.length}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wide">Domains</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
