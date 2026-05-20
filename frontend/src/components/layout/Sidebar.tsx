import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Plus,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Zap,
  BarChart3,
} from 'lucide-react';
import { cn, getInitials } from '../../utils';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    label: 'All Leads',
    path: '/leads',
    icon: <Users className="w-4 h-4" />,
  },
  {
    label: 'New Lead',
    path: '/leads/create',
    icon: <Plus className="w-4 h-4" />,
  },
  {
    label: 'Analytics',
    path: '/admin/analytics',
    icon: <BarChart3 className="w-4 h-4" />,
  },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-surface-900 text-white flex flex-col z-40',
        'transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-700/50">
        <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!isCollapsed && (
          <div className="animate-fade-in overflow-hidden">
            <span className="font-display text-sm font-700 text-white tracking-tight leading-none">
              Smart Leads
            </span>
            <p className="text-[10px] text-surface-400 mt-0.5 uppercase tracking-widest">
              Dashboard
            </p>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="ml-auto p-1 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-white transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <X className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2">
        {!isCollapsed && (
          <p className="text-[10px] uppercase tracking-widest text-surface-500 px-3 mb-2">
            Navigation
          </p>
        )}
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/dashboard' &&
                location.pathname.startsWith(item.path));

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group',
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-surface-400 hover:text-white hover:bg-surface-700/50',
                    isCollapsed && 'justify-center px-2'
                  )}
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className={cn(isActive ? 'text-white' : 'text-surface-400 group-hover:text-white')}>
                    {item.icon}
                  </span>
                  {!isCollapsed && (
                    <span className="font-medium animate-fade-in">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User */}
      <div className="border-t border-surface-700/50 p-3">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-700/30 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {user ? getInitials(user.name) : 'U'}
            </div>
            <div className="flex-1 min-w-0 animate-fade-in">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-surface-400 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

// ===== MOBILE HEADER =====
interface MobileHeaderProps {
  onMenuOpen: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ onMenuOpen }) => (
  <header className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-surface-200 px-4 py-3 flex items-center gap-4">
    <button
      onClick={onMenuOpen}
      className="p-2 rounded-lg hover:bg-surface-100 text-surface-600"
    >
      <Menu className="w-5 h-5" />
    </button>
    <div className="flex items-center gap-2">
      <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
        <Zap className="w-3.5 h-3.5 text-white" />
      </div>
      <span className="font-display font-700 text-sm text-surface-900">Smart Leads</span>
    </div>
  </header>
);

// ===== PAGE HEADER =====
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  breadcrumbs?: { label: string; path?: string }[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  action,
  breadcrumbs,
}) => (
  <div className="mb-8">
    {breadcrumbs && breadcrumbs.length > 0 && (
      <nav className="flex items-center gap-1.5 text-xs text-surface-500 mb-3">
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={i}>
            {i > 0 && <ChevronRight className="w-3 h-3" />}
            {crumb.path ? (
              <Link to={crumb.path} className="hover:text-brand-600 transition-colors">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-surface-800 font-medium">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>
    )}
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-display font-700 text-surface-900 leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-surface-500 mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  </div>
);
