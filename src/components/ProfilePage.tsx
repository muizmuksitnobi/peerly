'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, IndianRupee, FileText, HandHelping, LogOut } from 'lucide-react';
import { Category, CATEGORY_COLORS, CATEGORIES, Request, getInitials } from '@/lib/types';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import CategoryBadge from './CategoryBadge';

function MiniRequestCard({ request, onClick }: { request: Request; onClick: () => void }) {
  const displayName = request.userName || 'User';
  const displayInitials = request.userInitials || getInitials(displayName);
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer p-5"
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-peerly-primary-light flex items-center justify-center text-[11px] font-semibold text-peerly-primary-hover">
          {displayInitials}
        </div>
        <span className="text-xs font-medium text-peerly-text">{displayName}</span>
        <span className="text-[10px] text-peerly-text-secondary flex items-center gap-0.5">
          <Clock className="w-3 h-3" />
          {new Date(request.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
      </div>
      <h4 className="text-sm font-semibold text-peerly-text mb-1.5 line-clamp-1">{request.title}</h4>
      <div className="flex items-center gap-2 flex-wrap">
        <CategoryBadge category={request.category} />
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
            request.type === 'need'
              ? 'bg-peerly-primary-light text-peerly-primary-hover'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {request.type === 'need' ? 'I Need' : 'I Offer'}
        </span>
        {request.price && (
          <span className="flex items-center gap-0.5 text-[10px] font-medium text-peerly-primary-hover">
            <IndianRupee className="w-3 h-3" />
            {request.price.toLocaleString()}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function ProfilePage() {
  const { requests, offers, navigateTo, fetchRequests } = usePeerlyStore();
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'offers'>('requests');

  // Fetch requests to ensure we have latest data
  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  if (!user) return null;

  const myRequests = requests.filter((r) => r.userId === user.id);
  const myOffers = Object.entries(offers).flatMap(([reqId, offs]) =>
    offs.filter((o) => o.userId === user.id).map((o) => ({ ...o, requestId: reqId }))
  );
  const offeredRequests = myOffers.map((o) => requests.find((r) => r.id === o.requestId)).filter(Boolean) as Request[];

  const handleSignOut = async () => {
    await signOut();
    navigateTo('login');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      {/* Profile Header */}
      <div className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6 sm:p-8 mb-5">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-18 h-18 rounded-full bg-peerly-primary-light flex items-center justify-center text-2xl font-bold text-peerly-primary-hover" style={{ width: '72px', height: '72px' }}>
            {user.initials}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-peerly-text">{user.name}</h1>
            <p className="text-sm text-peerly-text-secondary">{user.bio || user.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-2 text-xs text-peerly-text-secondary hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
        <div className="flex gap-8">
          <div className="text-center">
            <p className="text-2xl font-bold text-peerly-text">{myRequests.length}</p>
            <p className="text-xs text-peerly-text-secondary">Requests</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-peerly-text">{myOffers.length}</p>
            <p className="text-xs text-peerly-text-secondary">Offers</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === 'requests'
              ? 'bg-peerly-primary-light text-peerly-primary-hover'
              : 'bg-peerly-card text-peerly-text-secondary border border-peerly-border hover:bg-peerly-bg'
          }`}
        >
          My Requests
        </button>
        <button
          onClick={() => setActiveTab('offers')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === 'offers'
              ? 'bg-peerly-primary-light text-peerly-primary-hover'
              : 'bg-peerly-card text-peerly-text-secondary border border-peerly-border hover:bg-peerly-bg'
          }`}
        >
          My Offers
        </button>
      </div>

      {/* Content */}
      <div className="space-y-3">
        {activeTab === 'requests' ? (
          myRequests.length === 0 ? (
            <div className="text-center py-14 bg-peerly-card rounded-2xl border border-peerly-border shadow-sm">
              <div className="w-14 h-14 rounded-full bg-peerly-bg flex items-center justify-center mx-auto mb-3">
                <FileText className="w-7 h-7 text-peerly-text-secondary" />
              </div>
              <p className="text-sm font-medium text-peerly-text-secondary">You haven&apos;t created any requests yet</p>
              <button
                onClick={() => navigateTo('create')}
                className="mt-3 text-sm font-medium text-peerly-primary hover:text-peerly-primary-hover transition-colors"
              >
                Create your first request →
              </button>
            </div>
          ) : (
            myRequests.map((req) => (
              <MiniRequestCard
                key={req.id}
                request={req}
                onClick={() => navigateTo('details', req.id)}
              />
            ))
          )
        ) : offeredRequests.length === 0 ? (
          <div className="text-center py-14 bg-peerly-card rounded-2xl border border-peerly-border shadow-sm">
            <div className="w-14 h-14 rounded-full bg-peerly-bg flex items-center justify-center mx-auto mb-3">
              <HandHelping className="w-7 h-7 text-peerly-text-secondary" />
            </div>
            <p className="text-sm font-medium text-peerly-text-secondary">You haven&apos;t made any offers yet</p>
            <button
              onClick={() => navigateTo('home')}
              className="mt-3 text-sm font-medium text-peerly-primary hover:text-peerly-primary-hover transition-colors"
            >
              Browse requests →
            </button>
          </div>
        ) : (
          offeredRequests.map((req) => (
            <MiniRequestCard
              key={req.id}
              request={req}
              onClick={() => navigateTo('details', req.id)}
            />
          ))
        )}
      </div>
    </motion.div>
  );
}
