'use client';

import { useEffect } from 'react';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import BottomNav from '@/components/BottomNav';
import HomeFeed from '@/components/HomeFeed';
import CreateRequest from '@/components/CreateRequest';
import RequestDetails from '@/components/RequestDetails';
import ChatUI from '@/components/ChatUI';
import ProfilePage from '@/components/ProfilePage';
import CategoriesPage from '@/components/CategoriesPage';
import LoginPage from '@/components/LoginPage';
import SignupPage from '@/components/SignupPage';
import { Toaster } from 'sonner';

export default function Home() {
  const { currentPage, fetchRequests } = usePeerlyStore();
  const { user, loading, mounted } = useAuth();

  // Fetch requests once user is logged in
  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user, fetchRequests]);

  // Always show the same loading spinner during SSR and until the client mounts
  // This prevents hydration mismatches between server and client rendering
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-peerly-bg flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-peerly-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Auth pages — no app shell
  if (currentPage === 'login' || currentPage === 'signup') {
    return (
      <>
        <Toaster position="top-center" richColors />
        {currentPage === 'login' ? <LoginPage /> : <SignupPage />}
      </>
    );
  }

  // Not authenticated → show login
  if (!user) {
    return (
      <>
        <Toaster position="top-center" richColors />
        <LoginPage />
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomeFeed />;
      case 'create':
        return <CreateRequest />;
      case 'details':
        return <RequestDetails />;
      case 'messages':
        return <ChatUI />;
      case 'profile':
        return <ProfilePage />;
      case 'categories':
        return <CategoriesPage />;
      default:
        return <HomeFeed />;
    }
  };

  const isChatPage = currentPage === 'messages';

  return (
    <div className="min-h-screen bg-peerly-bg">
      <Toaster position="top-center" richColors />
      <Navbar />

      <div className="lg:flex">
        <Sidebar />
        <main
          className={
            isChatPage
              ? 'flex-1 lg:ml-0 pb-16 lg:pb-0'
              : 'flex-1 p-5 lg:p-8 max-w-3xl mx-auto lg:mx-0 lg:max-w-none pb-20 lg:pb-8'
          }
        >
          {renderPage()}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
