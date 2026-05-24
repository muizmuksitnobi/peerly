'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, IndianRupee, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Category, CATEGORIES } from '@/lib/types';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';

export default function CreateRequest() {
  const { addRequest, navigateTo, setCategoryFilter } = usePeerlyStore();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [type, setType] = useState<'need' | 'offer'>('need');
  const [price, setPrice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!category) newErrors.category = 'Please select a category';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;

    setSubmitting(true);
    await addRequest(
      {
        title: title.trim(),
        description: description.trim(),
        category: category as Category,
        type,
        price: price ? parseInt(price) : undefined,
      },
      user.id,
      user.name
    );
    setSubmitting(false);

    toast.success('Request created successfully!');
    setCategoryFilter(category as Category);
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
        <h1 className="text-2xl font-bold text-peerly-text">Create a Request</h1>
        <p className="text-sm text-peerly-text-secondary mt-1">Post what you need or what you can offer to the community</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-peerly-card rounded-2xl border border-peerly-border shadow-sm p-6 sm:p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-peerly-text mb-2">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Need a Python tutor for Data Structures"
            className={`w-full px-4 py-3 bg-peerly-bg border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all ${
              errors.title ? 'border-red-400' : 'border-peerly-border'
            }`}
          />
          {errors.title && <p className="text-xs text-red-500 mt-1.5">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-peerly-text mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your request in detail — what you need, when, and any preferences..."
            rows={4}
            className={`w-full px-4 py-3 bg-peerly-bg border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all resize-none ${
              errors.description ? 'border-red-400' : 'border-peerly-border'
            }`}
          />
          {errors.description && <p className="text-xs text-red-500 mt-1.5">{errors.description}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-peerly-text mb-2">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className={`w-full px-4 py-3 bg-peerly-bg border rounded-xl text-sm text-peerly-text focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all appearance-none cursor-pointer ${
              errors.category ? 'border-red-400' : 'border-peerly-border'
            }`}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-red-500 mt-1.5">{errors.category}</p>}
        </div>

        {/* Type Toggle */}
        <div>
          <label className="block text-sm font-medium text-peerly-text mb-2">Type</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType('need')}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200 border-2 ${
                type === 'need'
                  ? 'bg-peerly-primary-light text-peerly-primary-hover border-peerly-primary/30'
                  : 'bg-peerly-bg text-peerly-text-secondary border-peerly-border hover:bg-gray-50'
              }`}
            >
              I Need
            </button>
            <button
              type="button"
              onClick={() => setType('offer')}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200 border-2 ${
                type === 'offer'
                  ? 'bg-gray-200 text-gray-700 border-gray-300'
                  : 'bg-peerly-bg text-peerly-text-secondary border-peerly-border hover:bg-gray-50'
              }`}
            >
              I Offer
            </button>
          </div>
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium text-peerly-text mb-2">
            Price <span className="text-peerly-text-secondary font-normal">(optional)</span>
          </label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              min="0"
              className="w-full pl-10 pr-4 py-3 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 focus:border-peerly-primary transition-all"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-peerly-primary hover:bg-peerly-primary-hover text-white font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <PlusCircle className="w-5 h-5" />
              Create Request
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
