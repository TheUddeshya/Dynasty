import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StoriesPage() {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Stories</h1>
        <p className="text-sm text-muted-foreground">
          Curated narratives are planned. For now, use Explore and Search.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Stories will provide neutral, sourced walkthroughs of family and influence networks.
        </CardContent>
      </Card>
    </div>
  );
}

