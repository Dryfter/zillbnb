import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import PropertyDetails from "@/pages/PropertyDetails";
import PropertyCreate from "@/pages/PropertyCreate";
import PropertyEdit from "@/pages/PropertyEdit";
import ZillowSearch from "@/pages/ZillowSearch";
import AnalyzeProperty from "@/pages/AnalyzeProperty";
import SavedProperties from "@/pages/SavedProperties";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/new" component={PropertyCreate} />
      <Route path="/search" component={ZillowSearch} />
      <Route path="/analyze" component={AnalyzeProperty} />
      <Route path="/saved" component={SavedProperties} />
      <Route path="/properties/:id" component={PropertyDetails} />
      <Route path="/properties/:id/edit" component={PropertyEdit} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
