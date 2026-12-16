import { useMemo } from "react";
import { useLocation } from "wouter";
import { useDynastyData, getNodeColor } from "@/features/data/useDynastyData";
import { searchAll } from "@/features/search/search";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Search, Users, FolderOpen, ChevronRight, AlertCircle } from "lucide-react";

function useQuery() {
  const [location] = useLocation();
  return useMemo(() => new URL(location, window.location.origin).searchParams, [location]);
}

export function SearchPage() {
  const [, setLocation] = useLocation();
  const params = useQuery();
  const q = params.get("q") ?? "";
  const { data, loading, error } = useDynastyData();

  const results = useMemo(() => {
    if (!data) return [];
    return searchAll(data, q, 60);
  }, [data, q]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="space-y-3 text-center">
          <div className="w-12 h-12 rounded-full border border-primary/20 animate-pulse-slow mx-auto" />
          <p className="text-sm text-muted-foreground">Loading records…</p>
        </div>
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

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">Encyclopedia</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-gradient-primary">Search</h1>
        <p className="text-sm text-muted-foreground">
          Searching across {data.people.length} people and {data.families.length} families.
        </p>
      </div>

      {/* Search bar */}
      <div className="relative group max-w-2xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors duration-200" />
        <Input
          value={q}
          onChange={e => {
            const v = e.target.value;
            setLocation(v.trim() ? `/search?q=${encodeURIComponent(v)}` : "/search");
          }}
          placeholder="Search people, families, roles, biography notes…"
          className="pl-11 pr-4 h-12 rounded-2xl bg-white/5 border-white/8 text-sm placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-primary/50 focus-visible:bg-white/8 transition-all duration-200 w-full"
          autoFocus
        />
        {q.trim() && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground/60">
            {results.length} result{results.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Empty state */}
      {q.trim() && results.length === 0 && (
        <div className="glass rounded-2xl py-16 text-center space-y-3">
          <Search className="w-10 h-10 text-muted-foreground/30 mx-auto" />
          <h3 className="text-base font-semibold">No records found</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            No matches for "<span className="text-foreground">{q}</span>". Try a different search term.
          </p>
        </div>
      )}

      {/* Landing state */}
      {!q.trim() && (
        <div className="grid sm:grid-cols-2 gap-4">
          <Link href="/people"
            className="glass glass-hover rounded-2xl p-6 flex items-center gap-4 group card-lift">
            <div className="w-12 h-12 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm">Browse People</div>
              <div className="text-xs text-muted-foreground mt-0.5">{data.people.length} profiles indexed</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/families"
            className="glass glass-hover rounded-2xl p-6 flex items-center gap-4 group card-lift">
            <div className="w-12 h-12 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm">Browse Families</div>
              <div className="text-xs text-muted-foreground mt-0.5">{data.families.length} family clusters</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      )}

      {/* Results grid */}
      {results.length > 0 && (
        <div className="space-y-3 stagger">
          {results.map(r => {
            if (r.type === "person") {
              const p = r.person;
              const color = getNodeColor(p.roles[0] || "");
              return (
                <Link key={p.id} href={`/people/${p.id}`}
                  className="glass glass-hover rounded-2xl p-4 pl-5 flex items-center gap-4 group relative overflow-hidden card-lift block animate-fade-up">
                  <div className="role-stripe" style={{ backgroundColor: color }} />

                  <div
                    className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-black text-sm text-white"
                    style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${color} 60%)` }}
                  >
                    {p.name.charAt(0)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate group-hover:text-primary transition-colors">{p.name}</div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">{p.familyName}</div>
                    {p.bio && (
                      <div className="text-xs text-muted-foreground/70 line-clamp-1 mt-1 leading-relaxed">{p.bio}</div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <Badge variant="secondary"
                      className="text-[9px] px-2 h-4.5 rounded-full bg-white/5 border-white/8 text-muted-foreground font-medium">
                      Person
                    </Badge>
                    {p.roles.slice(0, 1).map(role => (
                      <Badge key={role} variant="outline"
                        className="text-[9px] px-2 h-4.5 rounded-full border font-medium"
                        style={{ color, borderColor: `${color}40` }}>
                        {role}
                      </Badge>
                    ))}
                  </div>

                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            }

            const f = r.family;
            return (
              <Link key={f.id} href={`/families/${f.id}`}
                className="glass glass-hover rounded-2xl p-4 pl-5 flex items-center gap-4 group relative overflow-hidden card-lift block animate-fade-up">
                <div className="role-stripe bg-primary/60" />

                <div className="w-10 h-10 rounded-xl shrink-0 bg-primary/12 border border-primary/20 flex items-center justify-center">
                  <FolderOpen className="w-4.5 h-4.5 text-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm truncate group-hover:text-primary transition-colors">{f.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{f.memberIds.length} members</div>
                </div>

                <Badge variant="secondary"
                  className="text-[9px] px-2 h-4.5 rounded-full bg-white/5 border-white/8 text-muted-foreground font-medium shrink-0">
                  Family
                </Badge>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
