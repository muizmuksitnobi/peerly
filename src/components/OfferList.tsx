'use client';

import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { usePeerlyStore } from '@/lib/store';

export default function OfferList({ requestId }: { requestId: string }) {
  const { offers, getUserById, currentUser, navigateTo } = usePeerlyStore();
  const requestOffers = offers.filter((o) => o.requestId === requestId);

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const handleChat = (userId: string) => {
    // Navigate to messages page - the chat UI will handle finding/creating the conversation
    navigateTo('messages');
  };

  if (requestOffers.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 rounded-full bg-[#F5F7F9] flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-5 h-5 text-[#6B7280]" />
        </div>
        <p className="text-sm text-[#6B7280]">No offers yet. Be the first to reply!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {requestOffers.map((offer, i) => {
        const user = getUserById(offer.userId);
        const isCurrentUser = offer.userId === currentUser.id;

        return (
          <motion.div
            key={offer.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.05 }}
            className="bg-[#F5F7F9] rounded-xl p-4"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: user?.avatarColor || '#6B7280' }}
              >
                <span className="text-white text-[10px] font-bold">{user?.initials || '?'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-[#111827]">
                    {isCurrentUser ? 'You' : user?.name || 'Unknown'}
                  </span>
                  <span className="text-xs text-[#6B7280]">{timeAgo(offer.createdAt)}</span>
                  {offer.price !== undefined && offer.price > 0 && (
                    <span className="ml-auto px-2 py-0.5 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#16A34A]">
                      ₹{offer.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#111827]">{offer.message}</p>
                {!isCurrentUser && (
                  <button
                    onClick={() => handleChat(offer.userId)}
                    className="mt-2 flex items-center gap-1 text-xs font-medium text-[#16A34A] hover:text-[#22DD22] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
