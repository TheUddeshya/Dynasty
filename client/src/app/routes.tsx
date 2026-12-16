import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import { ExplorePage } from "@/features/explore/ExplorePage";
import { SearchPage } from "@/features/search/SearchPage";
import { PeopleIndexPage } from "@/features/people/PeopleIndexPage";
import { PersonPage } from "@/features/people/PersonPage";
import { FamiliesIndexPage } from "@/features/families/FamiliesIndexPage";
import { FamilyPage } from "@/features/families/FamilyPage";
import { StoriesPage } from "@/features/stories/StoriesPage";

export function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={ExplorePage} />
      <Route path="/search" component={SearchPage} />
      <Route path="/people" component={PeopleIndexPage} />
      <Route path="/people/:personId" component={PersonPage} />
      <Route path="/families" component={FamiliesIndexPage} />
      <Route path="/families/:familyId" component={FamilyPage} />
      <Route path="/stories" component={StoriesPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

