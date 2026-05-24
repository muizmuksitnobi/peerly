'use client';

import { Category, CATEGORY_COLORS } from '@/lib/types';

export default function CategoryBadge({ category }: { category: Category }) {
  const colors = CATEGORY_COLORS[category];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
      <span>{colors.icon}</span>
      {category}
    </span>
  );
}
