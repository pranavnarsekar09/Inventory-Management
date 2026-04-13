import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Moon, Sun, List } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "@/components/AppSidebar";
import Index from "./pages/Index";
import Products from "./pages/Products";
import Suppliers from "./pages/Suppliers";
import StockMovements from "./pages/StockMovements";
import Users from "./pages/Users";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import { authStorage, hasAnyRole } from "@/services/api";

const queryClient = new QueryClient();

const ProtectedApp = () => {
  if (!authStorage.isAuthenticated()) {
    return <Navigate to="/auth" replace />;
  }

  return <AppLayout />;
};

const PublicAuth = () => {
  if (authStorage.isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return <Auth />;
};

const AppLayout = () => {
  const { theme, setTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground">
              <List size={20} weight="bold" />
            </SidebarTrigger>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 px-2.5 font-mono text-xs"
              onClick={() => setTheme(isLight ? "dark" : "light")}
            >
              {isLight ? <Moon size={14} weight="bold" /> : <Sun size={14} weight="bold" />}
              {isLight ? "DARK" : "LIGHT"}
            </Button>
          </header>
          <main className="flex-1 p-6">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/products" element={<Products />} />
              <Route
                path="/suppliers"
                element={hasAnyRole("ADMIN", "MANAGER") ? <Suppliers /> : <Navigate to="/" replace />}
              />
              <Route
                path="/users"
                element={hasAnyRole("ADMIN") ? <Users /> : <Navigate to="/" replace />}
              />
              <Route path="/stock-movements" element={<StockMovements />} />
              <Route path="/account" element={<Account />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<PublicAuth />} />
            <Route path="/*" element={<ProtectedApp />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
