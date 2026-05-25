import Link from 'next/link';
import { Home, Settings, History, Activity } from 'lucide-react';
import { UserButton } from '@clerk/nextjs';

export function Sidebar() {
  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen border-r border-gray-800">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight text-emerald-400">VERTO</h1>
        <p className="text-xs text-gray-400 mt-1">Pre-deployment Checklist</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        <Link href="/" className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-md transition-colors">
          <Home className="w-5 h-5" />
          Dashboard
        </Link>
        <Link href="/history" className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-md transition-colors">
          <History className="w-5 h-5" />
          Deploy History
        </Link>
        <Link href="/settings" className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-md transition-colors">
          <Settings className="w-5 h-5" />
          Team Settings
        </Link>
      </nav>

      <div className="p-4 border-t border-gray-800 flex items-center gap-3">
        <UserButton afterSignOutUrl="/" />
        <span className="text-sm text-gray-400">Account</span>
      </div>
    </div>
  );
}
