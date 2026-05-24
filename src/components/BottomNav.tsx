'use client';

import { Home, PlusCircle, Grid3X3, MessageCircle, User } from 'lucide-react';
import { usePeerlyStore } from '@/lib/store';

export default function BottomNav() {
  const { currentPage, navigateTo } = usePeerlyStore();

  const navItems = [
    { page: 'home' as const, icon: Home, label: 'Home' },
    { page: 'create' as const, icon: PlusCircle, label: 'Create' },
    { page: 'categories' as const, icon: Grid3X3, label: 'Categories' },
    { page: 'messages' as const, icon: MessageCircle, label: 'Chat' },
    { page: 'profile' as const, icon: User, label: 'Profile' },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-peerly-card/80 backdrop-blur-xl border-t border-peerly-border/50 safe-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ page, icon: Icon, label }) => (
          <button
            key={page}
            onClick={() => navigateTo(page)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[56px] ${
              currentPage === page
                ? 'text-peerly-primary'
                : 'text-peerly-text-secondary'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
