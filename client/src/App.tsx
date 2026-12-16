import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import AdminDashboard from "@/pages/AdminDashboard";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppShell } from "@/app/AppShell";
import { AppRoutes } from "@/app/routes";

function Router() {
  return (
    <Switch>
      <Route
        path="/admin"
        component={() => (
          <AppShell>
            <AdminDashboard />
          </AppShell>
        )}
      />
      <Route
        path="/*?"
        component={() => (
          <AppShell>
            <AppRoutes />
          </AppShell>
        )}
      />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
