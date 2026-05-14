'use client';

import React from "react"

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Briefcase,
  Users,
  GraduationCap,
  BarChart3,
  FileText,
  MessageSquare,
  Bell,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles?: string[];
}

export function AppSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const getNavItems = (): NavItem[] => {
    const role = user?.role;
    const baseItems = [
      {
        label: 'Profile',
        href: '/app/profile',
        icon: <Users className="h-5 w-5" />,
      },
    ];

    switch (role) {
      case 'job_seeker':
        return [
          ...baseItems,
          {
            label: 'Dashboard',
            href: '/app/jobseeker',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'Jobs',
            href: '/app/jobseeker/jobs',
            icon: <Briefcase className="h-5 w-5" />,
          },
          {
            label: 'Resume',
            href: '/app/jobseeker/resume',
            icon: <FileText className="h-5 w-5" />,
          },
          {
            label: 'Programs',
            href: '/app/jobseeker/programs',
            icon: <GraduationCap className="h-5 w-5" />,
          },
          {
            label: 'Notifications',
            href: '/app/jobseeker/notifications',
            icon: <Bell className="h-5 w-5" />,
          },
          {
            label: 'Chat Assistant',
            href: '/app/jobseeker/chat',
            icon: <MessageSquare className="h-5 w-5" />,
          },
        ];

      case 'student':
        return [
          ...baseItems,
          {
            label: 'Dashboard',
            href: '/app/student',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'Resume',
            href: '/app/student/resume',
            icon: <FileText className="h-5 w-5" />,
          },
          {
            label: 'Programs',
            href: '/app/student/programs',
            icon: <GraduationCap className="h-5 w-5" />,
          },
          {
            label: 'Notifications',
            href: '/app/student/notifications',
            icon: null,
          },
          {
            label: 'Chat Assistant',
            href: '/app/student/chat',
            icon: <MessageSquare className="h-5 w-5" />,
          },
        ];

      case 'employer':
        return [
          ...baseItems,
          {
            label: 'Dashboard',
            href: '/app/employer',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'Jobs',
            href: '/app/employer/jobs',
            icon: <Briefcase className="h-5 w-5" />,
          },
          {
            label: 'Applications',
            href: '/app/employer/applications',
            icon: <FileText className="h-5 w-5" />,
          },
          {
            label: 'Candidates',
            href: '/app/employer/candidates',
            icon: <Users className="h-5 w-5" />,
          },
        ];

      case 'institution':
        return [
          ...baseItems,
          {
            label: 'Dashboard',
            href: '/app/institution',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'Programs',
            href: '/app/institution/programs',
            icon: <GraduationCap className="h-5 w-5" />,
          },
          {
            label: 'Analytics',
            href: '/app/institution/analytics',
            icon: <BarChart3 className="h-5 w-5" />,
          },
        ];

      case 'admin':
        return [
          ...baseItems,
          {
            label: 'Dashboard',
            href: '/app/admin',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'Users',
            href: '/app/admin/users',
            icon: <Users className="h-5 w-5" />,
          },
          {
            label: 'Analytics',
            href: '/app/admin/analytics',
            icon: <BarChart3 className="h-5 w-5" />,
          },
          {
            label: 'System',
            href: '/app/admin/system',
            icon: <BarChart3 className="h-5 w-5" />,
          },
        ];

      default:
        return baseItems;
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <Link href="/app" className="text-2xl font-bold text-blue-400 hover:text-blue-300">
          SkillLink
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                pathname?.startsWith(item.href)
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800'
              )}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </div>
          </Link>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-700 space-y-3">
        <div className="px-4 py-2 text-sm">
          <p className="text-slate-400">Logged in as</p>
          <p className="text-white font-semibold truncate">{user?.full_name}</p>
          <p className="text-xs text-slate-400 mt-1 capitalize">{user?.role?.replace('_', ' ')}</p>
        </div>
        <Button
          onClick={logout}
          variant="outline"
          className="w-full justify-start gap-2 border-slate-600 hover:bg-slate-800 bg-transparent"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
