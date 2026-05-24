export interface User {
  id: string;
  email: string;
  name: string;
  initials: string;
  avatar?: string;
  bio?: string;
}

export interface Request {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: Category;
  type: 'need' | 'offer';
  price?: number;
  upvotes: number;
  upvotedBy: string[];
  createdAt: string;
  // Joined from profiles
  userName?: string;
  userInitials?: string;
}

export interface Offer {
  id: string;
  requestId: string;
  userId: string;
  message: string;
  price?: number;
  createdAt: string;
  // Joined from profiles
  userName?: string;
  userInitials?: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  // Joined from profiles
  otherName?: string;
  otherInitials?: string;
  otherBio?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export type Category = 'Study' | 'Buy/Sell' | 'Services' | 'Accommodation' | 'Freelance';

export const CATEGORIES: Category[] = ['Study', 'Buy/Sell', 'Services', 'Accommodation', 'Freelance'];

export const CATEGORY_COLORS: Record<Category, { bg: string; text: string; icon: string }> = {
  'Study': { bg: 'bg-blue-100', text: 'text-blue-700', icon: '📚' },
  'Buy/Sell': { bg: 'bg-orange-100', text: 'text-orange-700', icon: '🛒' },
  'Services': { bg: 'bg-purple-100', text: 'text-purple-700', icon: '🔧' },
  'Accommodation': { bg: 'bg-teal-100', text: 'text-teal-700', icon: '🏠' },
  'Freelance': { bg: 'bg-pink-100', text: 'text-pink-700', icon: '💼' },
};

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
