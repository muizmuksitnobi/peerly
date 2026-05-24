'use client';

import { Home, PlusCircle, Grid3X3, MessageCircle, User, LogOut } from 'lucide-react';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import Image from 'next/image';

export default function Sidebar() {
  const { currentPage, navigateTo } = usePeerlyStore();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigateTo('login');
  };

  const navItems = [
    { page: 'home' as const, icon: Home, label: 'Home' },
    { page: 'create' as const, icon: PlusCircle, label: 'Create Request' },
    { page: 'categories' as const, icon: Grid3X3, label: 'Categories' },
    { page: 'messages' as const, icon: MessageCircle, label: 'Messages' },
    { page: 'profile' as const, icon: User, label: 'Profile' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-peerly-card border-r border-peerly-border h-[calc(100vh-56px)] sticky top-14 p-4">
      {/* Logo area */}
      <button
        onClick={() => navigateTo('home')}
        className="flex items-center gap-2.5 mb-6 px-2 group"
      >
        <Image
          src="/peerly-logo.png"
          alt="Peerly"
          width={36}
          height={36}
          className="h-9 w-auto transition-transform duration-200 group-hover:scale-105"
          priority
        />
        <span className="text-xl font-bold text-peerly-text tracking-tight">Peerly</span>
      </button>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ page, icon: Icon, label }) => (
          <button
            key={page}
            onClick={() => navigateTo(page)}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
              currentPage === page
                ? 'bg-peerly-primary-light text-peerly-primary-hover'
                : 'text-peerly-text-secondary hover:bg-peerly-bg hover:text-peerly-text'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-peerly-border">
        {user && (
          <div className="flex items-center gap-3 px-4 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-peerly-primary-light flex items-center justify-center text-xs font-semibold text-peerly-primary-hover">
              {user.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-peerly-text truncate">{user.name}</p>
              <p className="text-[10px] text-peerly-text-secondary truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-4 py-2 text-xs text-peerly-text-secondary hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
