import { Link, useLocation } from "wouter";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  PawPrint, 
  BarChart3, 
  ClipboardList, 
  Search, 
  Settings, 
  LogOut,
  Menu,
  X 
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Daily Checklist", href: "/daily-checklist", icon: ClipboardList },
  { name: "Beat Inspection", href: "/beat-inspection", icon: Search },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const logout = useLogout();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleLogout = () => {
    logout.mutate();
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
              {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <h1 className="ml-3 text-lg font-semibold text-gray-900">Zoo Management</h1>
          </div>
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.profileImageUrl} alt={user?.firstName} />
            <AvatarFallback>{user?.firstName?.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white shadow-lg border-r border-gray-200",
        isMobileOpen && "lg:hidden fixed inset-0 z-50 flex w-64"
      )}>
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 px-4 mb-8">
            <div className="w-8 h-8 bg-zoo-primary rounded-full flex items-center justify-center">
              <PawPrint className="w-5 h-5 text-white" />
            </div>
            <h1 className="ml-3 text-xl font-bold text-gray-900">Zoo Management</h1>
          </div>
          
          {/* User Profile */}
          <div className="px-4 mb-6">
            <div className="flex items-center p-3 bg-zoo-primary/10 rounded-lg">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.profileImageUrl} alt={user?.firstName} />
                <AvatarFallback>{user?.firstName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <a className={cn(
                    "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-zoo-primary text-white"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}>
                    <Icon className={cn(
                      "mr-3 text-sm",
                      isActive ? "text-white" : "text-gray-400 group-hover:text-gray-500"
                    )} />
                    {item.name}
                  </a>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="flex-shrink-0 px-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:bg-red-50 hover:text-red-600"
              onClick={handleLogout}
              disabled={logout.isPending}
            >
              <LogOut className="mr-3 h-4 w-4" />
              {logout.isPending ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
