import { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { useDynastyData, NODE_COLOR_LEGEND, getNodeColor } from "@/features/data/useDynastyData";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  X, ZoomIn, ZoomOut, Maximize2, Eye, EyeOff,
  Play, Pause, RotateCcw, SlidersHorizontal, ChevronRight,
  Network, Users, AlertCircle, Loader2,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import ForceGraph2D from "react-force-graph-2d";
import { AnimatePresence, motion } from "framer-motion";

type Filters = { q: string; familyIds: string[]; roles: string[] };
function uniq<T>(items: T[]) { return Array.from(new Set(items)); }

export function ExplorePage() {
  const { data, loading, error } = useDynastyData();
  const { theme } = useTheme();
  const graphRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 600 });

  const [filters, setFilters] = useState<Filters>({ q: "", familyIds: [], roles: [] });
  const [showLabels, setShowLabels] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [isPhysicsActive, setIsPhysicsActive] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Responsive canvas sizing
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setDims({
          w: containerRef.current.offsetWidth,
          h: containerRef.current.offsetHeight,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const allRoles = useMemo(() => {
    if (!data) return [];
    return uniq(data.people.flatMap(p => p.roles)).sort((a, b) => a.localeCompare(b));
  }, [data]);

  const filteredData = useMemo(() => {
    if (!data) return { people: [], nodes: [], links: [] };
    const q = filters.q.trim().toLowerCase();
    const matchedPeople = data.people.filter(p => {
      if (filters.familyIds.length > 0 && !filters.familyIds.includes(p.familyId)) return false;
      if (filters.roles.length > 0 && !filters.roles.some(r => p.roles.includes(r))) return false;
      if (!q) return true;
      return `${p.name} ${p.familyName} ${p.roles.join(" ")}`.toLowerCase().includes(q);
    });
    const matchedIds = new Set(matchedPeople.map(p => p.id));
    return {
      people: matchedPeople,
      nodes: data.graphData.nodes.filter(n => matchedIds.has(n.id)),
      links: data.graphData.links.filter(l => {
        const sId = typeof l.source === "string" ? l.source : (l.source as any).id;
        const tId = typeof l.target === "string" ? l.target : (l.target as any).id;
        return matchedIds.has(sId) && matchedIds.has(tId);
      }),
    };
  }, [data, filters]);

  const selectedPerson = useMemo(() =>
    data && selectedNodeId ? data.personById[selectedNodeId] ?? null : null,
    [data, selectedNodeId]);

  const hasActiveFilters = filters.q.trim() || filters.familyIds.length > 0 || filters.roles.length > 0;

  useEffect(() => {
    if (data && graphRef.current) {
      setTimeout(() => graphRef.current?.zoomToFit(600, 40), 400);
    }
  }, [data]);

  const handleZoomIn  = () => graphRef.current?.zoom(graphRef.current.zoom() * 1.4, 350);
  const handleZoomOut = () => graphRef.current?.zoom(graphRef.current.zoom() / 1.4, 350);
  const handleFit     = () => { graphRef.current?.zoomToFit(500, 40); };
  const handlePhysicsToggle = () => {
    setIsPhysicsActive(prev => {
      if (prev) graphRef.current?.d3PauseSimulation();
      else      graphRef.current?.d3ReheatSimulation();
      return !prev;
    });
  };

  const drawNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    if (!isFinite(node.x) || !isFinite(node.y)) return;

    const isHovered  = hoveredNode === node.id;
    const isSelected = selectedNodeId === node.id;
    const r = isSelected ? 7 : isHovered ? 6.5 : 5;
    const color = node.color ?? "#818cf8";

    // Outer glow
    if (isHovered || isSelected) {
      const glowGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 3.5);
      glowGrad.addColorStop(0, `${color}60`);
      glowGrad.addColorStop(1, "transparent");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core node gradient
    const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.4, color);
    grad.addColorStop(1, `${color}80`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Selected ring
    if (isSelected) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5 / globalScale;
      ctx.setLineDash([3 / globalScale, 2 / globalScale]);
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 3 / globalScale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Label
    if (showLabels && (globalScale > 0.9 || isHovered || isSelected)) {
      const fs = Math.max(11 / globalScale, 6);
      ctx.font = `600 ${fs}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const textY = node.y + r + 2.5 / globalScale;

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillText(node.name, node.x + 0.4, textY + 0.4);
      // Text
      ctx.fillStyle = isSelected ? "#ffffff" : isHovered ? "#ffffff" : "rgba(255,255,255,0.85)";
      ctx.fillText(node.name, node.x, textY);
    }
  }, [hoveredNode, selectedNodeId, showLabels]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border border-primary/20 animate-pulse-slow" />
          <Loader2 className="absolute inset-0 m-auto w-7 h-7 text-primary animate-spin" />
        </div>
        <p className="text-sm text-muted-foreground tracking-wide">Initialising knowledge graph…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <AlertCircle className="w-10 h-10 text-destructive" />
        <p className="text-sm text-destructive">{error ?? "Failed to load dataset."}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
            Bollywood · Knowledge Graph
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-gradient-primary">
            Interactive Network
          </h1>
          <p className="text-sm text-muted-foreground max-w-md">
            {data.people.length} entities · {data.families.length} family clusters mapped across{" "}
            {data.graphData.links.length} relationship edges.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSidebarOpen(v => !v)}
            className={`gap-1.5 rounded-full border text-xs h-8 transition-all duration-200 ${sidebarOpen
                ? "bg-primary/15 border-primary/30 text-primary"
                : "bg-white/5 border-white/8 text-muted-foreground hover:text-foreground"}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </Button>
          <Link href="/search">
            <Button variant="outline" size="sm"
              className="gap-1.5 rounded-full border-white/8 bg-white/5 hover:bg-white/10 text-xs h-8 text-muted-foreground hover:text-foreground">
              <Users className="w-3.5 h-3.5" />
              Browse All
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Layout ─────────────────────────────────────────────── */}
      <div className="flex gap-5 items-start relative">

        {/* Sidebar filters */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              key="sidebar"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              className="w-64 shrink-0 space-y-3"
            >
              {/* Search filter */}
              <div className="glass rounded-2xl p-4 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Filters</p>
                <Input
                  value={filters.q}
                  onChange={e => setFilters(prev => ({ ...prev, q: e.target.value }))}
                  placeholder="Name, profession…"
                  className="h-8 text-xs rounded-xl bg-white/5 border-white/8"
                />

                {/* Families */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Families</span>
                    {filters.familyIds.length > 0 && (
                      <button onClick={() => setFilters(p => ({ ...p, familyIds: [] }))}
                        className="text-[10px] text-primary hover:underline">Clear</button>
                    )}
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {data.families.map(f => (
                      <label key={f.id} className="flex items-center gap-2 py-0.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={filters.familyIds.includes(f.id)}
                          onChange={e => setFilters(prev => ({
                            ...prev,
                            familyIds: e.target.checked
                              ? [...prev.familyIds, f.id]
                              : prev.familyIds.filter(x => x !== f.id),
                          }))}
                          className="rounded border-white/10 text-primary focus:ring-primary/20 w-3 h-3 shrink-0"
                        />
                        <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors truncate">{f.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Roles */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Roles</span>
                    {filters.roles.length > 0 && (
                      <button onClick={() => setFilters(p => ({ ...p, roles: [] }))}
                        className="text-[10px] text-primary hover:underline">Clear</button>
                    )}
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {allRoles.map(role => (
                      <label key={role} className="flex items-center gap-2 py-0.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={filters.roles.includes(role)}
                          onChange={e => setFilters(prev => ({
                            ...prev,
                            roles: e.target.checked
                              ? [...prev.roles, role]
                              : prev.roles.filter(x => x !== role),
                          }))}
                          className="rounded border-white/10 text-primary focus:ring-primary/20 w-3 h-3 shrink-0"
                        />
                        <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors truncate">{role}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={() => setFilters({ q: "", familyIds: [], roles: [] })}
                    className="w-full text-xs text-primary hover:text-primary/80 py-1.5 rounded-lg border border-primary/20 hover:bg-primary/5 transition-all"
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              {/* Legend */}
              <div className="glass rounded-2xl p-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Legend</p>
                <div className="space-y-1.5">
                  {NODE_COLOR_LEGEND.map(l => (
                    <div key={l.label} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: l.color, boxShadow: `0 0 6px ${l.color}60` }} />
                      <span className="text-[11px] text-muted-foreground">{l.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Graph canvas area ─────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div
            className="relative rounded-2xl overflow-hidden border border-white/6 bg-black/70"
            style={{ height: "calc(100vh - 240px)", minHeight: 480 }}
            ref={containerRef}
          >
            {/* Dot grid overlay */}
            <div className="absolute inset-0 dot-grid pointer-events-none opacity-40" />

            {/* HUD – camera controls */}
            <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1 p-1 bg-black/50 backdrop-blur-md rounded-full border border-white/8">
              {[
                { icon: <ZoomIn className="w-3.5 h-3.5" />, action: handleZoomIn, title: "Zoom In" },
                { icon: <ZoomOut className="w-3.5 h-3.5" />, action: handleZoomOut, title: "Zoom Out" },
                { icon: <Maximize2 className="w-3.5 h-3.5" />, action: handleFit, title: "Fit" },
              ].map(({ icon, action, title }) => (
                <button key={title} onClick={action} title={title}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/8 transition-all">
                  {icon}
                </button>
              ))}

              <span className="w-px h-4 bg-white/10 mx-0.5" />

              <button
                onClick={() => setShowLabels(v => !v)} title={showLabels ? "Hide Labels" : "Show Labels"}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${showLabels ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-white/8"}`}>
                {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => setShowParticles(v => !v)} title="Toggle particles"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${showParticles ? "text-cyan-400 bg-cyan-400/10" : "text-muted-foreground hover:bg-white/8"}`}>
                <Play className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handlePhysicsToggle} title={isPhysicsActive ? "Pause" : "Resume"}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${!isPhysicsActive ? "text-amber-400 bg-amber-400/10" : "text-muted-foreground hover:bg-white/8"}`}>
                {isPhysicsActive ? <Pause className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5 animate-spin-slow" />}
              </button>
            </div>

            {/* Stats HUD */}
            <div className="absolute bottom-3.5 left-3.5 z-20 flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/8 rounded-full px-3 py-1">
                <Network className="w-3 h-3 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground font-mono">
                  {filteredData.nodes.length} nodes · {filteredData.links.length} links
                </span>
              </div>
            </div>

            {/* Force graph */}
            <ForceGraph2D
              ref={graphRef}
              graphData={filteredData}
              width={dims.w}
              height={dims.h}
              backgroundColor="transparent"
              nodeRelSize={6}
              nodeVal="val"
              linkColor={link => (link as any).color}
              linkWidth={link => ((link as any).type === "family" ? 0.6 : 1.4)}
              linkDirectionalParticles={showParticles ? 2 : 0}
              linkDirectionalParticleWidth={1.8}
              linkDirectionalParticleSpeed={0.005}
              linkDirectionalParticleColor={() => "rgba(255,255,255,0.75)"}
              onNodeClick={(node: any) => setSelectedNodeId(prev => prev === node.id ? null : node.id)}
              onNodeHover={(node: any) => setHoveredNode(node ? node.id : null)}
              cooldownTicks={120}
              nodeCanvasObject={drawNode}
            />
          </div>

          {/* ── Selected profile drawer ─────────────────────── */}
          <AnimatePresence>
            {selectedPerson && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="glass rounded-2xl relative overflow-hidden">
                  {/* Role accent stripe */}
                  <div
                    className="absolute top-0 left-0 w-full h-0.5"
                    style={{ background: `linear-gradient(to right, ${getNodeColor(selectedPerson.roles[0] ?? "")}, transparent)` }}
                  />

                  <div className="p-5 flex flex-col sm:flex-row gap-5">
                    {/* Avatar placeholder */}
                    <div
                      className="w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-xl font-black text-white/90"
                      style={{ background: `radial-gradient(circle at 30% 30%, white 0%, ${getNodeColor(selectedPerson.roles[0] ?? "")} 60%)` }}
                    >
                      {selectedPerson.name.charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">
                            Selected Profile
                          </p>
                          <h2 className="text-xl font-extrabold tracking-tight leading-tight">{selectedPerson.name}</h2>
                          <Link href={`/families/${selectedPerson.familyId}`}
                            className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                            {selectedPerson.familyName}
                          </Link>
                        </div>
                        <button onClick={() => setSelectedNodeId(null)}
                          className="w-7 h-7 rounded-full border border-white/8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/8 transition-all shrink-0">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {selectedPerson.roles.map(r => (
                          <Badge key={r} variant="outline"
                            className="text-[10px] h-5 px-2 border rounded-full font-medium"
                            style={{ color: getNodeColor(r), borderColor: `${getNodeColor(r)}40` }}>
                            {r}
                          </Badge>
                        ))}
                        {selectedPerson.domains.map(d => (
                          <Badge key={d} variant="secondary"
                            className="text-[10px] h-5 px-2 rounded-full bg-white/5 text-muted-foreground border-white/8">
                            {d}
                          </Badge>
                        ))}
                      </div>

                      {selectedPerson.bio && (
                        <p className="text-xs text-muted-foreground/85 leading-relaxed line-clamp-2">
                          {selectedPerson.bio}
                        </p>
                      )}

                      <div className="flex items-center gap-3 pt-1">
                        <Link href={`/people/${selectedPerson.id}`}>
                          <Button size="sm"
                            className="h-7 px-4 rounded-full text-xs font-semibold gap-1.5">
                            Full Profile
                            <ChevronRight className="w-3 h-3" />
                          </Button>
                        </Link>
                        <button onClick={() => setSelectedNodeId(null)}
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
