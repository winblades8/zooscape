import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import Dashboard from "@/pages/dashboard";
import DailyChecklist from "@/pages/daily-checklist";
import BeatInspection from "@/pages/beat-inspection";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-zoo-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 lg:pl-64">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/daily-checklist" component={DailyChecklist} />
          <Route path="/beat-inspection" component={BeatInspection} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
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

// import React from "react";
// import { Switch, Route, useLocation } from "wouter";
// import { queryClient } from "./lib/queryClient";
// import { QueryClientProvider } from "@tanstack/react-query";
// import { Toaster } from "@/components/ui/toaster";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { useAuth } from "@/hooks/use-auth";
// import Dashboard from "@/pages/dashboard";
// import DailyChecklist from "@/pages/daily-checklist";
// import BeatInspection from "@/pages/beat-inspection";
// import Login from "@/pages/login";
// import NotFound from "@/pages/not-found";
// import Sidebar from "@/components/layout/sidebar";

// function Redirect({ to }: { to: string }) {
//   const [, setLocation] = useLocation();
//   React.useEffect(() => setLocation(to), [to, setLocation]);
//   return null;
// }

// function Router() {
//   const { isAuthenticated, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-zoo-primary"></div>
//       </div>
//     );
//   }

//   // When not authenticated: only allow /login and redirect everything else to /login
//   if (!isAuthenticated) {
//     return (
//       <Switch>
//         <Route path="/login" component={Login} />
//         <Route>
//           <Redirect to="/login" />
//         </Route>
//       </Switch>
//     );
//   }

//   // Authenticated: show app layout and routes; redirect /login to dashboard
//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar />
//       <div className="flex-1 lg:pl-64">
//         <Switch>
//           <Route path="/" component={Dashboard} />
//           <Route path="/daily-checklist" component={DailyChecklist} />
//           <Route path="/beat-inspection" component={BeatInspection} />
//           <Route path="/login">
//             <Redirect to="/" />
//           </Route>
//           <Route component={NotFound} />
//         </Switch>
//       </div>
//     </div>
//   );
// }

// function App() {
//   return (
//     <QueryClientProvider client={queryClient}>
//       <TooltipProvider>
//         <Toaster />
//         <Router />
//       </TooltipProvider>
//     </QueryClientProvider>
//   );
// }

// export default App;