'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, PlusCircle, FileQuestion } from 'lucide-react';
import { Category, CATEGORIES } from '@/lib/types';
import { usePeerlyStore } from '@/lib/store';
import RequestCard from './RequestCard';
import CategoryBadge from './CategoryBadge';

export default function HomeFeed() {
  const { requests, searchQuery, categoryFilter, typeFilter, setCategoryFilter, setTypeFilter, navigateTo, loadingRequests } = usePeerlyStore();

  const filteredRequests = requests.filter((req) => {
    const matchesSearch = !searchQuery ||
      req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || req.category === categoryFilter;
    const matchesType = typeFilter === 'all' || req.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div>
      {/* Filter Bar */}
      <div className="mb-5 space-y-3">
        {/* Type Filter */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-peerly-text-secondary shrink-0" />
          <div className="flex gap-1.5">
            {[
              { value: 'all' as const, label: 'All' },
              { value: 'need' as const, label: 'I Need' },
              { value: 'offer' as const, label: 'I Offer' },
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setTypeFilter(value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  typeFilter === value
                    ? value === 'need'
                      ? 'bg-peerly-primary-light text-peerly-primary-hover'
                      : value === 'offer'
                      ? 'bg-gray-200 text-gray-700'
                      : 'bg-peerly-text text-white'
                    : 'bg-peerly-bg text-peerly-text-secondary hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {categoryFilter && (
            <button
              onClick={() => setCategoryFilter(null)}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-peerly-primary text-white"
            >
              {categoryFilter}
              <X className="w-3 h-3" />
            </button>
          )}
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
              className={`shrink-0 ${categoryFilter === cat ? 'hidden' : ''}`}
            >
              <CategoryBadge category={cat} />
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      {filteredRequests.length > 0 && (
        <p className="text-xs text-peerly-text-secondary mb-4">
          {filteredRequests.length} {filteredRequests.length === 1 ? 'request' : 'requests'} found
          {categoryFilter && ` in ${categoryFilter}`}
          {searchQuery && ` matching "${searchQuery}"`}
        </p>
      )}

      {/* Loading state */}
      {loadingRequests && (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-peerly-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Feed */}
      <AnimatePresence mode="popLayout">
        <div className="space-y-4">
          {!loadingRequests && filteredRequests.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 bg-peerly-card rounded-2xl border border-peerly-border shadow-sm"
            >
              <div className="w-16 h-16 rounded-full bg-peerly-primary-light flex items-center justify-center mx-auto mb-4">
                <FileQuestion className="w-8 h-8 text-peerly-primary-hover" />
              </div>
              <p className="text-lg font-semibold text-peerly-text mb-1">No requests yet</p>
              <p className="text-sm text-peerly-text-secondary mb-4">
                {searchQuery || categoryFilter
                  ? 'Try adjusting your filters or search terms'
                  : 'Be the first to post a request on Peerly'}
              </p>
              {!searchQuery && !categoryFilter && (
                <button
                  onClick={() => navigateTo('create')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-peerly-primary hover:bg-peerly-primary-hover text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
                >
                  <PlusCircle className="w-4 h-4" />
                  Create Request
                </button>
              )}
            </motion.div>
          ) : (
            filteredRequests.map((req, i) => (
              <RequestCard key={req.id} request={req} index={i} />
            ))
          )}
        </div>
      </AnimatePresence>
    </div>
  );
}
