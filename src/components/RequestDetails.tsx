'use client';

import { motion } from 'framer-motion';
import { ArrowBigUp, MessageSquare, Clock, IndianRupee, ArrowLeft, Send, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Request } from '@/lib/types';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import CategoryBadge from './CategoryBadge';

export default function RequestDetails() {
  const { requests, offers, upvoteRequest, addOffer, navigateTo, startChat, selectedRequestId, fetchOffers, loadingOffers } = usePeerlyStore();
  const { user } = useAuth();
  const [offerMessage, setOfferMessage] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const request = requests.find((r) => r.id === selectedRequestId);

  // Fetch offers when viewing a request
  useEffect(() => {
    if (selectedRequestId) {
      fetchOffers(selectedRequestId);
    }
  }, [selectedRequestId, fetchOffers]);

  if (!request) {
    return (
      <div className="text-center py-16">
        <p className="text-peerly-text-secondary">Request not found</p>
        <button
          onClick={() => navigateTo('home')}
          className="mt-2 text-sm text-peerly-primary hover:text-peerly-primary-hover"
        >
          Back to Feed
        </button>
      </div>
    );
  }

  const requestOffers = offers[request.id] || [];
  const isUpvoted = user ? request.upvotedBy.includes(user.id) : false;
  const displayName = request.userName || 'User';
  const displayInitials = request.userInitials || 'U';

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerMessage.trim() || !user) return;
    setSubmitting(true);
    await addOffer(
      {
        requestId: request.id,
        userId: user.id,
        message: offerMessage.trim(),
        price: offerPrice ? parseInt(offerPrice) : undefined,
      },
      user.id,
      user.name
    );
    setOfferMessage('');
    setOfferPrice('');
    setSubmitting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto"
    >
      {/* Back button */}
      <button
        onClick={() => navigateTo('home')}
        className="flex items-center gap-1.5 text-sm text-peerly-text-secondary hover:text-peerly-text mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Feed
      </button>

      {/* Request Card */}
      <div className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6 sm:p-8 mb-5">
        {/* User info */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-full bg-peerly-primary-light flex items-center justify-center text-sm font-semibold text-peerly-primary-hover">
            {displayInitials}
          </div>
          <div>
            <p className="text-sm font-semibold text-peerly-text">{displayName}</p>
            <p className="text-xs text-peerly-text-secondary flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(request.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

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
          {request.price && (
            <div className="flex items-center gap-0.5 bg-peerly-primary-light px-3 py-1.5 rounded-full">
              <IndianRupee className="w-3.5 h-3.5 text-peerly-primary-hover" />
              <span className="text-sm font-bold text-peerly-primary-hover">{request.price.toLocaleString()}</span>
              <span className="text-xs text-peerly-primary-hover ml-1">Deal</span>
            </div>
          )}
        </div>

        {/* Content */}
        <h1 className="text-xl font-bold text-peerly-text mb-3">{request.title}</h1>
        <p className="text-sm text-peerly-text-secondary leading-relaxed whitespace-pre-line">{request.description}</p>

        {/* Actions */}
        <div className="flex items-center gap-4 mt-5 pt-5 border-t border-peerly-border/50">
          <button
            onClick={() => user && upvoteRequest(request.id, user.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
              isUpvoted
                ? 'bg-peerly-primary-light text-peerly-primary font-semibold'
                : 'text-peerly-text-secondary hover:bg-peerly-primary-light hover:text-peerly-primary'
            }`}
          >
            <ArrowBigUp className={`w-5 h-5 ${isUpvoted ? 'fill-peerly-primary' : ''}`} />
            {request.upvotes}
          </button>
          <div className="flex items-center gap-1.5 text-sm text-peerly-text-secondary">
            <MessageSquare className="w-4 h-4" />
            {requestOffers.length} {requestOffers.length === 1 ? 'offer' : 'offers'}
          </div>
        </div>
      </div>

      {/* Offers Section */}
      <div className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-peerly-text mb-5">Offers ({requestOffers.length})</h2>

        {loadingOffers ? (
          <div className="flex justify-center py-8">
            <div className="w-5 h-5 border-2 border-peerly-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : requestOffers.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-14 h-14 rounded-full bg-peerly-bg flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="w-7 h-7 text-peerly-text-secondary" />
            </div>
            <p className="text-sm font-medium text-peerly-text-secondary">No offers yet. Be the first to make an offer!</p>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {requestOffers.map((offer, i) => {
              const offerName = offer.userName || 'User';
              const offerInitials = offer.userInitials || 'U';
              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 p-4 bg-peerly-bg rounded-xl"
                >
                  <div className="w-9 h-9 rounded-full bg-peerly-primary-light flex items-center justify-center text-xs font-semibold text-peerly-primary-hover shrink-0">
                    {offerInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-medium text-peerly-text">{offerName}</span>
                      <span className="text-xs text-peerly-text-secondary">{new Date(offer.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      {offer.price && (
                        <span className="flex items-center gap-0.5 text-xs font-medium text-peerly-primary-hover bg-peerly-primary-light px-2 py-0.5 rounded-full">
                          <IndianRupee className="w-3 h-3" />
                          {offer.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-peerly-text-secondary">{offer.message}</p>
                    {user && offer.userId !== user.id && (
                      <button
                        onClick={() => startChat(user.id, offer.userId)}
                        className="mt-2 text-xs font-medium text-peerly-primary hover:text-peerly-primary-hover transition-colors"
                      >
                        Chat with {offerName.split(' ')[0]} →
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Offer Input */}
        {user && request.userId !== user.id && (
          <form onSubmit={handleSubmitOffer} className="space-y-3 pt-4 border-t border-peerly-border/50">
            <textarea
              value={offerMessage}
              onChange={(e) => setOfferMessage(e.target.value)}
              placeholder="Write your offer..."
              rows={2}
              className="w-full px-4 py-3 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all resize-none"
            />
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
                <input
                  type="number"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="Offer price (optional)"
                  min="0"
                  className="w-full pl-10 pr-4 py-2.5 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={!offerMessage.trim() || submitting}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-peerly-primary hover:bg-peerly-primary-hover text-white font-medium rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Offer
              </button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
}
