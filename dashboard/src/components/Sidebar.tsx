"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, History, LogOut } from 'lucide-react';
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
    <div className="w-60 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Logo */}
      <div className="px-5 py-5">
        <Link href="/" className="flex items-center gap-2.5 group w-fit">
          <img src="/logo.png" alt="Verto Logo" className="w-8 h-8" />
          <span className="text-base font-bold text-gray-900 tracking-tight">Verto</span>
        </Link>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 mt-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                isActive 
                  ? 'bg-gray-100 text-gray-900' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center gap-3 px-2 py-2">
          <UserButton 
            appearance={{
              elements: {
                avatarBox: "w-8 h-8 rounded-full ring-1 ring-gray-200"
              }
            }}
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-gray-900 leading-tight truncate">
              {user?.firstName || 'Developer'}
            </span>
            <span className="text-xs text-gray-400 truncate">
              {user?.primaryEmailAddress?.emailAddress || 'Pro Plan'}
            </span>
          </div>
        </div>
        
        <SignOutButton redirectUrl="/">
          <button className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-1 text-[13px] text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-medium">
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
