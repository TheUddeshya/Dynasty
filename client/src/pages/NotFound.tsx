import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Home, Network } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary/8 rounded-full blur-[140px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-cyan-400/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />

      {/* Dot grid */}
      <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />

      <div className="relative text-center space-y-8 px-4 animate-fade-up max-w-lg">
        {/* Huge 404 number */}
        <div className="relative select-none">
          <div
            className="text-[160px] sm:text-[200px] font-extrabold leading-none tracking-tighter pointer-events-none"
            style={{
              fontFamily: "'Syne', sans-serif",
              background: "linear-gradient(135deg, oklch(0.96 0.005 260 / 10%) 0%, oklch(0.68 0.21 280 / 15%) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            404
          </div>
          {/* Outline overlay */}
          <div
            className="absolute inset-0 text-[160px] sm:text-[200px] font-extrabold leading-none tracking-tighter pointer-events-none"
            style={{
              fontFamily: "'Syne', sans-serif",
              WebkitTextStroke: "1px oklch(0.68 0.21 280 / 20%)",
              WebkitTextFillColor: "transparent",
            }}
          >
            404
          </div>
        </div>

        {/* Message */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <Network className="w-3 h-3" />
            Node not found in graph
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            This page doesn't exist
          </h1>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
            The record you're looking for isn't in the knowledge graph. It may have been moved or removed.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/">
            <Button
              id="not-found-home-btn"
              className="gap-2 rounded-full px-6 h-10 font-semibold text-sm shadow-lg glow-primary"
            >
              <Home className="w-4 h-4" />
              Return Home
            </Button>
          </Link>
          <Link href="/search">
            <Button
              id="not-found-search-btn"
              variant="outline"
              className="gap-2 rounded-full px-6 h-10 font-semibold text-sm border-white/8 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground"
            >
              Search the Network
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
