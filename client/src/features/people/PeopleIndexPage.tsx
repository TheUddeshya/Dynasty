import { useDynastyData, getNodeColor } from "@/features/data/useDynastyData";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ChevronRight, AlertCircle } from "lucide-react";

export function PeopleIndexPage() {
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
        <h1 className="text-4xl font-extrabold tracking-tight text-gradient-primary">People</h1>
        <p className="text-sm text-muted-foreground">
          Alphabetical directory of {data.people.length} profiles across {data.families.length} family clusters.
        </p>
      </div>

      {/* People grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger">
        {data.people.map(p => {
          const color = getNodeColor(p.roles[0] || "");
          return (
            <Link
              key={p.id}
              href={`/people/${p.id}`}
              className="glass glass-hover rounded-2xl p-4 flex items-center gap-3.5 group card-lift relative overflow-hidden animate-fade-up block"
            >
              {/* Role stripe */}
              <div className="role-stripe opacity-50 group-hover:opacity-100 transition-opacity duration-200"
                style={{ backgroundColor: color }} />

              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-sm font-black text-white transition-transform duration-200 group-hover:scale-105"
                style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${color} 60%)` }}
              >
                {p.name.charAt(0)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate group-hover:text-primary transition-colors duration-200">
                  {p.name}
                </div>
                <div className="text-xs text-muted-foreground truncate mt-0.5">
                  {p.familyName}
                </div>
                {p.roles[0] && (
                  <div className="text-[10px] font-medium mt-0.5 truncate" style={{ color }}>
                    {p.roles[0]}
                  </div>
                )}
              </div>

              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
