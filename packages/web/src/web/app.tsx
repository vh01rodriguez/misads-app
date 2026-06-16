import { Route, Switch } from "wouter";
import Index from "./pages/index";
import AuthPage from "./pages/auth";
import DashboardPage from "./pages/dashboard";
import BuilderMisAdsPage from "./pages/builder-misads";
import BuilderGenericPage from "./pages/builder-generic";
import BuilderCompilerPage from "./pages/builder-compiler";
import BuildDetailPage from "./pages/build-detail";
import AdminPage from "./pages/admin";
import DownloadMisAdsPage from "./pages/download-misads";
import AutoClickPage from "./pages/auto-click";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/dashboard" component={DashboardPage} />
        <Route path="/builder/misads" component={BuilderMisAdsPage} />
        <Route path="/builder/generic" component={BuilderGenericPage} />
        <Route path="/builder/compiler" component={BuilderCompilerPage} />
        <Route path="/build/:buildId" component={BuildDetailPage} />
        <Route path="/admin" component={AdminPage} />
        <Route path="/descargar-misads" component={DownloadMisAdsPage} />
        <Route path="/auto-click" component={AutoClickPage} />
      </Switch>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
