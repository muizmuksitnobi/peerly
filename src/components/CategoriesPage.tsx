'use client';

import { motion } from 'framer-motion';
import { Category, CATEGORY_COLORS, CATEGORIES } from '@/lib/types';
import { usePeerlyStore } from '@/lib/store';

const CATEGORY_ICONS: Record<Category, string> = {
  'Study': '📚',
  'Buy/Sell': '🛒',
  'Services': '🔧',
  'Accommodation': '🏠',
  'Freelance': '💼',
};

export default function CategoriesPage() {
  const { requests, navigateTo, setCategoryFilter } = usePeerlyStore();

  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = requests.filter((r) => r.category === cat).length;
    return acc;
  }, {} as Record<Category, number>);

  const handleCategoryClick = (cat: Category) => {
    setCategoryFilter(cat);
    navigateTo('home');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-peerly-text">Categories</h1>
        <p className="text-sm text-peerly-text-secondary mt-1">Browse requests by category</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {CATEGORIES.map((cat, i) => {
          const colors = CATEGORY_COLORS[cat];
          return (
            <motion.button
              key={cat}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleCategoryClick(cat)}
              className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm hover:shadow-md transition-all duration-300 p-6 text-center"
            >
              <div className="text-4xl mb-3">{CATEGORY_ICONS[cat]}</div>
              <h3 className={`text-sm font-semibold ${colors.text} mb-1`}>{cat}</h3>
              <p className="text-xs text-peerly-text-secondary">{categoryCounts[cat]} requests</p>
            </motion.button>
          );
        })}
      </div>

      {/* Quick stats */}
      <div className="mt-8 bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6">
        <h2 className="text-sm font-semibold text-peerly-text mb-4">Quick Stats</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-peerly-primary-light rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-peerly-primary-hover">{requests.length}</p>
            <p className="text-xs text-peerly-primary-hover/70">Total Requests</p>
          </div>
          <div className="bg-peerly-bg rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-peerly-text">{requests.filter(r => r.type === 'need').length}</p>
            <p className="text-xs text-peerly-text-secondary">Open Needs</p>
          </div>
          <div className="bg-peerly-bg rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-peerly-text">{requests.filter(r => r.type === 'offer').length}</p>
            <p className="text-xs text-peerly-text-secondary">Available Offers</p>
          </div>
          <div className="bg-peerly-bg rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-peerly-text">{CATEGORIES.length}</p>
            <p className="text-xs text-peerly-text-secondary">Categories</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
