"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, History, Activity, Zap, CheckCircle2, LogOut } from 'lucide-react';
import { UserButton, SignOutButton, useUser } from '@clerk/nextjs';

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Deploy History', href: '/dashboard/history', icon: History },
    { name: 'Team Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-[#0A0A0A] flex flex-col h-screen relative z-20">
      <div className="p-6 pb-2">
        <Link href="/" className="flex items-center gap-2 mb-1 group w-fit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white group-hover:text-blue-500 transition-colors shadow-[0_0_12px_rgba(59,130,246,0)] group-hover:shadow-[0_0_12px_rgba(59,130,246,0.5)]">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
            <line x1="12" y1="22" x2="12" y2="15.5"></line>
            <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
            <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
            <line x1="12" y1="2" x2="12" y2="8.5"></line>
          </svg>
          <h1 className="text-lg font-bold tracking-tight text-white group-hover:text-blue-500 transition-colors">Verto</h1>
        </Link>
      </div>
      
      <nav className="flex-1 px-3 space-y-1 mt-6">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive 
                  ? 'nav-item-active' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <UserButton 
            appearance={{
              elements: {
                avatarBox: "w-8 h-8 rounded-full shadow-sm ring-1 ring-white/10"
              }
            }}
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white leading-tight">
              {user?.firstName || 'Developer'}
            </span>
            <span className="text-xs text-gray-400">
              {user?.primaryEmailAddress?.emailAddress || 'Pro Plan'}
            </span>
          </div>
        </div>
        
        <SignOutButton redirectUrl="/">
          <button className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors border border-transparent">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
