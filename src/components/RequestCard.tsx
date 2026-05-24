'use client';

import { motion } from 'framer-motion';
import { ArrowBigUp, MessageSquare, Clock, IndianRupee } from 'lucide-react';
import { Request } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { usePeerlyStore } from '@/lib/store';
import CategoryBadge from './CategoryBadge';

export default function RequestCard({ request, index = 0 }: { request: Request; index?: number }) {
  const { navigateTo, upvoteRequest, offers } = usePeerlyStore();
  const { user } = useAuth();
  const isUpvoted = user ? request.upvotedBy.includes(user.id) : false;
  const offerCount = offers[request.id]?.length || 0;
  const displayName = request.userName || 'User';
  const displayInitials = request.userInitials || displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden group"
      onClick={() => navigateTo('details', request.id)}
    >
      <div className="p-5 sm:p-6">
        {/* Header: User info + timestamp */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-peerly-primary-light flex items-center justify-center text-sm font-semibold text-peerly-primary-hover shrink-0">
            {displayInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-peerly-text truncate">{displayName}</p>
            <p className="text-xs text-peerly-text-secondary flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {request.createdAt ? new Date(request.createdAt).toLocaleDateString() === new Date().toLocaleDateString()
                ? new Date(request.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : new Date(request.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                : ''}
            </p>
          </div>
          {request.price && (
            <div className="flex items-center gap-0.5 bg-peerly-primary-light px-3 py-1.5 rounded-full shrink-0">
              <IndianRupee className="w-3.5 h-3.5 text-peerly-primary-hover" />
              <span className="text-sm font-bold text-peerly-primary-hover">{request.price.toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-peerly-text mb-2 line-clamp-2 group-hover:text-peerly-primary-hover transition-colors duration-200">{request.title}</h3>

        {/* Description */}
        <p className="text-sm text-peerly-text-secondary mb-4 line-clamp-2 leading-relaxed">{request.description}</p>

        {/* Tags */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <CategoryBadge category={request.category} />
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              request.type === 'need'
                ? 'bg-peerly-primary-light text-peerly-primary-hover'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {request.type === 'need' ? 'I Need' : 'I Offer'}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-5 pt-3 border-t border-peerly-border/50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (user) upvoteRequest(request.id, user.id);
            }}
            className={`flex items-center gap-1.5 text-sm transition-all duration-200 ${
              isUpvoted
                ? 'text-peerly-primary font-semibold'
                : 'text-peerly-text-secondary hover:text-peerly-primary'
            }`}
          >
            <ArrowBigUp className={`w-5 h-5 transition-transform duration-200 ${isUpvoted ? 'fill-peerly-primary scale-110' : ''}`} />
            {request.upvotes}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigateTo('details', request.id);
            }}
            className="flex items-center gap-1.5 text-sm text-peerly-text-secondary hover:text-peerly-primary transition-all duration-200"
          >
            <MessageSquare className="w-4 h-4" />
            {offerCount} {offerCount === 1 ? 'offer' : 'offers'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
