'use client';

import { Search, Home, PlusCircle, MessageCircle, User, LogOut } from 'lucide-react';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import Image from 'next/image';

export default function Navbar() {
  const { searchQuery, setSearchQuery, navigateTo, currentPage } = usePeerlyStore();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigateTo('login');
  };

  return (
    <header className="sticky top-0 z-50 bg-peerly-card/80 backdrop-blur-xl border-b border-peerly-border/50 shadow-sm">
      <div className="flex items-center justify-between h-14 px-4 lg:px-6">
        {/* Logo */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center shrink-0"
        >
          <Image
            src="/peerly-logo.png"
            alt="Peerly"
            width={40}
            height={40}
            className="h-10 w-auto transition-transform duration-200 hover:scale-105"
            priority
          />
        </button>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
            <input
              type="text"
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
            />
          </div>
        </div>

        {/* Desktop Nav Tabs */}
        <nav className="hidden lg:flex items-center gap-1">
          {[
            { page: 'home' as const, icon: Home, label: 'Home' },
            { page: 'create' as const, icon: PlusCircle, label: 'Create' },
            { page: 'messages' as const, icon: MessageCircle, label: 'Messages' },
            { page: 'profile' as const, icon: User, label: 'Profile' },
          ].map(({ page, icon: Icon, label }) => (
            <button
              key={page}
              onClick={() => navigateTo(page)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                currentPage === page
                  ? 'bg-peerly-primary-light text-peerly-primary-hover'
                  : 'text-peerly-text-secondary hover:bg-peerly-bg'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
          {user && (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-peerly-text-secondary hover:bg-red-50 hover:text-red-600 transition-all duration-200 ml-1"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
