import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Calculator, AlertTriangle, User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeaderProps {
  title: string;
  showBack?: boolean;
}

export function Header({ title, showBack }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="app-header">
      <div className="app-header-container">
        {showBack && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10 -ml-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <h1 className="text-lg font-semibold flex-1">{title}</h1>
      </div>
    </header>
  );
}

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const navItems: NavItem[] = [
  { to: '/', icon: <Home className="h-5 w-5" />, label: 'Beranda' },
  { to: '/kalkulator', icon: <Calculator className="h-5 w-5" />, label: 'Kalkulator' },
  { to: '/lapor', icon: <AlertTriangle className="h-5 w-5" />, label: 'Lapor' },
  { to: '/admin', icon: <User className="h-5 w-5" />, label: 'Admin' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="app-bottom-nav">
      <div className="app-bottom-nav-container">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              {item.icon}
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
