"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, History, Activity, Zap } from 'lucide-react';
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
    <div className="w-64 glass flex flex-col h-screen border-r border-white/5 relative z-20">
      <div className="p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-6 h-6 text-emerald-400" />
          <h1 className="text-2xl font-bold tracking-tight gradient-text">VERTO</h1>
        </div>
        <p className="text-xs text-emerald-500/70 font-medium tracking-wide uppercase mt-2">
          Pre-deployment Checks
        </p>
      </div>
      
      <nav className="flex-1 px-3 space-y-1 mt-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'nav-item-active' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? '' : 'group-hover:scale-110'}`} />
              <span className="font-medium text-sm">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-md flex items-center gap-3 transition-colors hover:bg-white/5 cursor-pointer">
        <UserButton 
          appearance={{
            elements: {
              avatarBox: "w-9 h-9 border border-white/10"
            }
          }}
        />
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-200">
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
