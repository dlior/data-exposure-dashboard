import { Home, Shield, Database, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Exposures', href: '/exposures', icon: Shield },
  { name: 'Assets', href: '/assets', icon: Database },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const location = useLocation();

  return (
    <div className={cn("flex flex-col w-64 bg-slate-900 text-white", className)}>
      <div className="p-6">
        <h1 className="text-xl font-semibold">Data Exposure</h1>
      </div>

      <Separator className="bg-slate-700" />

      <nav className="flex-1 px-4 py-6">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <Button
                key={item.name}
                asChild
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start text-white hover:bg-slate-700",
                  isActive && "bg-slate-700 text-white hover:bg-slate-600"
                )}
              >
                <Link to={item.href}>
                  <Icon className="mr-3 h-4 w-4" />
                  {item.name}
                </Link>
              </Button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}