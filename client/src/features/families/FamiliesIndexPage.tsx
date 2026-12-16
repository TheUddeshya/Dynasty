import { useDynastyData } from "@/features/data/useDynastyData";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Network, ChevronRight, AlertCircle } from "lucide-react";

export function FamiliesIndexPage() {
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

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-up">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">Encyclopedia</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-gradient-primary">Families</h1>
        <p className="text-sm text-muted-foreground">
          {data.families.length} dynasty clusters documented in the knowledge graph.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Families", value: data.families.length },
          { label: "People", value: data.people.length },
          { label: "Connections", value: data.graphData.links.length },
        ].map(({ label, value }) => (
          <div key={label} className="glass rounded-2xl p-5 text-center">
            <div className="stat-num text-3xl text-foreground">{value}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Family grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger">
        {data.families.map(f => (
          <Link
            key={f.id}
            href={`/families/${f.id}`}
            className="glass glass-hover rounded-2xl p-5 flex items-center gap-4 group card-lift relative overflow-hidden animate-fade-up block"
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <div className="w-11 h-11 rounded-xl shrink-0 bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-200">
              <Network className="w-5 h-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm truncate group-hover:text-primary transition-colors duration-200">
                {f.name}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {f.memberIds.length} member{f.memberIds.length !== 1 ? "s" : ""}
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
