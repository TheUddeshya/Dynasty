import { useDynastyData, getNodeColor } from "@/features/data/useDynastyData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useLocation } from "wouter";
import { ArrowLeft, BookOpen, Users, Link2, Network, AlertCircle, ChevronRight } from "lucide-react";

type PersonPageProps = { params: { personId: string } };

export function PersonPage({ params }: PersonPageProps) {
  const { personId } = params;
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

  const person = data.personById[personId];
  if (!person) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
          <Users className="w-7 h-7 text-muted-foreground/40" />
        </div>
        <div>
          <h3 className="font-bold text-base">Profile not found</h3>
          <p className="text-sm text-muted-foreground mt-1">This person doesn't exist in the database.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setLocation("/")}
          className="rounded-full border-white/8 bg-white/5 text-xs gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Explore
        </Button>
      </div>
    );
  }

  const family = data.familyById[person.familyId];
  const familyPeople = (data.peopleByFamilyId[person.familyId] ?? []).filter(p => p.id !== person.id);
  const primaryColor = getNodeColor(person.roles[0] || "");

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-up">
      {/* Back */}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      {/* ── Hero header ───────────────────────────────────── */}
      <div className="glass rounded-2xl relative overflow-hidden">
        {/* Top accent bar */}
        <div className="h-0.5 w-full" style={{ background: `linear-gradient(to right, ${primaryColor}, transparent 70%)` }} />
        {/* Ambient glow */}
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full blur-[100px] pointer-events-none opacity-20"
          style={{ background: primaryColor }} />

        <div className="relative p-7 flex flex-col sm:flex-row gap-6">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-2xl shrink-0 flex items-center justify-center text-3xl font-black text-white shadow-xl"
            style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${primaryColor} 60%)` }}
          >
            {person.name.charAt(0)}
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">
                Person · Knowledge Profile
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {person.name}
              </h1>
              {family && (
                <Link href={`/families/${person.familyId}`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors mt-1 inline-block">
                  {family.name}
                </Link>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {person.roles.map(r => (
                <Badge key={r} variant="outline"
                  className="text-xs h-6 px-2.5 rounded-full font-semibold"
                  style={{ color: getNodeColor(r), borderColor: `${getNodeColor(r)}40`, background: `${getNodeColor(r)}10` }}>
                  {r}
                </Badge>
              ))}
              {person.domains.map(d => (
                <Badge key={d} variant="secondary"
                  className="text-xs h-6 px-2.5 rounded-full bg-white/6 text-muted-foreground border-white/8">
                  {d}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content grid ─────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Bio */}
          <div className="glass rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Biography</span>
            </div>
            {person.bio ? (
              <p className="text-sm leading-relaxed text-foreground/80">{person.bio}</p>
            ) : (
              <p className="text-sm text-muted-foreground/60 italic">No biography recorded for this profile.</p>
            )}
          </div>

          {/* Family members */}
          {familyPeople.length > 0 && (
            <div className="glass rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Family Members</span>
                </div>
                {family && (
                  <Link href={`/families/${family.id}`}
                    className="text-[10px] text-primary hover:underline font-medium">
                    View family →
                  </Link>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-2 stagger">
                {familyPeople.map(p => {
                  const c = getNodeColor(p.roles[0] || "");
                  return (
                    <Link key={p.id} href={`/people/${p.id}`}
                      className="glass-hover flex items-center gap-3 p-3 rounded-xl border border-white/6 group animate-fade-up transition-all">
                      <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-black text-white"
                        style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${c} 70%)` }}>
                        {p.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{p.name}</div>
                        <div className="text-[10px] text-muted-foreground truncate" style={{ color: c }}>{p.roles[0] ?? "—"}</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Connection tags */}
          {person.mentionsRaw.length > 0 && (
            <div className="glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Link2 className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Connections</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {person.mentionsRaw.map((m, i) => (
                  <Badge key={`${m}-${i}`} variant="secondary"
                    className="text-[10px] bg-white/5 border-white/8 text-muted-foreground font-normal rounded-full">
                    {m}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Family card */}
          {family && (
            <Link href={`/families/${family.id}`}
              className="glass glass-hover rounded-2xl p-5 space-y-2 block group card-lift relative overflow-hidden">
              <div className="h-0.5 w-full absolute top-0 left-0 bg-gradient-to-r from-primary/60 to-transparent" />
              <div className="flex items-center gap-2 text-muted-foreground">
                <Network className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Family</span>
              </div>
              <div className="font-bold text-sm group-hover:text-primary transition-colors">{family.name}</div>
              <div className="text-xs text-muted-foreground">{family.memberIds.length} members recorded</div>
            </Link>
          )}

          {/* Network link */}
          <Link href="/"
            className="glass glass-hover rounded-2xl p-5 flex items-center gap-3 group card-lift block">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Network className="w-4.5 h-4.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold">View in Network</div>
              <div className="text-xs text-muted-foreground">Find this node in the graph</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
