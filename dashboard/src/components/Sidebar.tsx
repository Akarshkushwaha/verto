"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, History, Activity, Zap, CheckCircle2 } from 'lucide-react';
import { UserButton, useUser } from '@clerk/nextjs';

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  const navItems = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Deploy History', href: '/history', icon: History },
    { name: 'Team Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-black flex flex-col h-screen relative z-20">
      <div className="p-6 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
            <line x1="12" y1="22" x2="12" y2="15.5"></line>
            <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
            <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
            <line x1="12" y1="2" x2="12" y2="8.5"></line>
          </svg>
          <h1 className="text-lg font-semibold tracking-tight text-white">Verto</h1>
        </div>
      </div>
      
      <nav className="flex-1 px-3 space-y-0.5 mt-6">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                isActive 
                  ? 'bg-white/10 text-white font-medium' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 flex items-center gap-3 transition-colors hover:bg-white/5 cursor-pointer mt-auto border-t border-white/5">
        <UserButton 
          appearance={{
            elements: {
              avatarBox: "w-8 h-8 rounded-full border border-white/10"
            }
          }}
        />
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-200 leading-tight">
            {user?.firstName || 'Developer'}
          </span>
          <span className="text-xs text-slate-500">
            {user?.primaryEmailAddress?.emailAddress || 'Pro Plan'}
          </span>
        </div>
      </div>
    </div>
  );
}
