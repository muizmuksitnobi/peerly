import { create } from 'zustand';
import {
  Request,
  Offer,
  Conversation,
  Message,
  Category,
  getInitials,
} from './types';
import { supabase, isSupabaseConfigured } from './supabase';

export type Page = 'home' | 'create' | 'details' | 'messages' | 'profile' | 'categories' | 'login' | 'signup';

interface PeerlyStore {
  // Navigation
  currentPage: Page;
  selectedRequestId: string | null;
  selectedChatId: string | null;
  navigateTo: (page: Page, id?: string | null) => void;

  // Data
  requests: Request[];
  offers: Record<string, Offer[]>;
  conversations: Conversation[];
  messages: Record<string, Message[]>;

  // Loading states
  loadingRequests: boolean;
  loadingOffers: boolean;
  loadingConversations: boolean;

  // Filters
  searchQuery: string;
  categoryFilter: Category | null;
  typeFilter: 'all' | 'need' | 'offer';
  setSearchQuery: (q: string) => void;
  setCategoryFilter: (c: Category | null) => void;
  setTypeFilter: (t: 'all' | 'need' | 'offer') => void;

  // Data fetching
  fetchRequests: () => Promise<void>;
  fetchOffers: (requestId: string) => Promise<void>;
  fetchConversations: (userId: string) => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;

  // Actions
  addRequest: (req: Omit<Request, 'id' | 'userId' | 'upvotes' | 'upvotedBy' | 'createdAt' | 'userName' | 'userInitials'>, userId: string, userName: string) => Promise<void>;
  addOffer: (offer: Omit<Offer, 'id' | 'createdAt' | 'userName' | 'userInitials'>, userId: string, userName: string) => Promise<void>;
  upvoteRequest: (requestId: string, userId: string) => Promise<void>;
  addMessage: (conversationId: string, content: string, senderId: string) => Promise<void>;
  startChat: (userId: string, otherUserId: string) => Promise<void>;
}

// Helper to map a Supabase request row to our Request type
function mapRequestRow(r: Record<string, unknown>): Request {
  return {
    id: r.id as string,
    userId: r.user_id as string,
    title: r.title as string,
    description: r.description as string,
    category: r.category as Category,
    type: r.type as 'need' | 'offer',
    price: r.price as number | undefined,
    upvotes: (r.upvotes as number) || 0,
    upvotedBy: (r.upvoted_by as string[]) || [],
    createdAt: r.created_at as string,
    userName: (r.profiles as Record<string, string>)?.name || 'User',
    userInitials: getInitials((r.profiles as Record<string, string>)?.name || 'U'),
  };
}

// Helper to map a Supabase offer row to our Offer type
function mapOfferRow(o: Record<string, unknown>): Offer {
  return {
    id: o.id as string,
    requestId: o.request_id as string,
    userId: o.user_id as string,
    message: o.message as string,
    price: o.price as number | undefined,
    createdAt: o.created_at as string,
    userName: (o.profiles as Record<string, string>)?.name || 'User',
    userInitials: getInitials((o.profiles as Record<string, string>)?.name || 'U'),
  };
}

export const usePeerlyStore = create<PeerlyStore>((set, get) => ({
  // Navigation
  currentPage: 'home',
  selectedRequestId: null,
  selectedChatId: null,
  navigateTo: (page, id = null) =>
    set({
      currentPage: page,
      ...(page === 'details' ? { selectedRequestId: id } : {}),
      ...(page === 'messages' ? { selectedChatId: id } : {}),
    }),

  // Data — starts EMPTY
  requests: [],
  offers: {},
  conversations: [],
  messages: {},

  // Loading states
  loadingRequests: false,
  loadingOffers: false,
  loadingConversations: false,

  // Filters
  searchQuery: '',
  categoryFilter: null,
  typeFilter: 'all',
  setSearchQuery: (q) => set({ searchQuery: q }),
  setCategoryFilter: (c) => set({ categoryFilter: c }),
  setTypeFilter: (t) => set({ typeFilter: t }),

  // Data fetching
  fetchRequests: async () => {
    set({ loadingRequests: true });
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('requests')
          .select('*, profiles:user_id(name)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          const requests = data.map(mapRequestRow);
          set({ requests, loadingRequests: false });
          return;
        }
        console.error('fetchRequests error:', error);
      }
    } catch (err) {
      console.error('fetchRequests exception:', err);
    }
    set({ loadingRequests: false });
  },

  fetchOffers: async (requestId: string) => {
    set({ loadingOffers: true });
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('offers')
          .select('*, profiles:user_id(name)')
          .eq('request_id', requestId)
          .order('created_at', { ascending: true });

        if (!error && data) {
          const offers = data.map(mapOfferRow);
          set((state) => ({
            offers: { ...state.offers, [requestId]: offers },
            loadingOffers: false,
          }));
          return;
        }
        console.error('fetchOffers error:', error);
      }
    } catch (err) {
      console.error('fetchOffers exception:', err);
    }
    set({ loadingOffers: false });
  },

  fetchConversations: async (userId: string) => {
    set({ loadingConversations: true });
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('conversations')
          .select('*')
          .contains('participant_ids', [userId])
          .order('last_message_time', { ascending: false, nullsFirst: false });

        if (!error && data) {
          const conversations: Conversation[] = await Promise.all(
            data.map(async (c: Record<string, unknown>) => {
              const otherId = (c.participant_ids as string[]).find((id) => id !== userId);
              let otherName = 'User';
              let otherInitials = 'U';
              let otherBio = '';

              if (otherId) {
                const { data: profile } = await supabase
                  .from('profiles')
                  .select('name, bio')
                  .eq('id', otherId)
                  .single();
                if (profile) {
                  otherName = (profile as Record<string, string>).name || 'User';
                  otherInitials = getInitials(otherName);
                  otherBio = (profile as Record<string, string>).bio || '';
                }
              }

              return {
                id: c.id as string,
                participantIds: c.participant_ids as string[],
                lastMessage: c.last_message as string | undefined,
                lastMessageTime: c.last_message_time as string | undefined,
                otherName,
                otherInitials,
                otherBio,
              };
            })
          );
          set({ conversations, loadingConversations: false });
          return;
        }
        console.error('fetchConversations error:', error);
      }
    } catch (err) {
      console.error('fetchConversations exception:', err);
    }
    set({ loadingConversations: false });
  },

  fetchMessages: async (conversationId: string) => {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', conversationId)
          .order('created_at', { ascending: true });

        if (!error && data) {
          const messages: Message[] = data.map((m: Record<string, unknown>) => ({
            id: m.id as string,
            conversationId: m.conversation_id as string,
            senderId: m.sender_id as string,
            content: m.content as string,
            createdAt: m.created_at as string,
          }));
          set((state) => ({
            messages: { ...state.messages, [conversationId]: messages },
          }));
          return;
        }
        console.error('fetchMessages error:', error);
      }
    } catch (err) {
      console.error('fetchMessages exception:', err);
    }
  },

  // Actions
  addRequest: async (req, userId, userName) => {
    if (!isSupabaseConfigured) return;

    try {
      // Insert without id — let Supabase generate UUID
      const { data, error } = await supabase
        .from('requests')
        .insert({
          user_id: userId,
          title: req.title,
          description: req.description,
          category: req.category,
          type: req.type,
          price: req.price || null,
          upvotes: 0,
          upvoted_by: [],
        })
        .select('*, profiles:user_id(name)')
        .single();

      if (error) {
        console.error('addRequest error:', error);
        return;
      }

      if (data) {
        const newReq = mapRequestRow(data as Record<string, unknown>);
        set((state) => ({
          requests: [newReq, ...state.requests],
          offers: { ...state.offers, [newReq.id]: [] },
        }));
      }
    } catch (err) {
      console.error('addRequest exception:', err);
    }
  },

  addOffer: async (offer, userId, userName) => {
    if (!isSupabaseConfigured) return;

    try {
      const { data, error } = await supabase
        .from('offers')
        .insert({
          request_id: offer.requestId,
          user_id: userId,
          message: offer.message,
          price: offer.price || null,
        })
        .select('*, profiles:user_id(name)')
        .single();

      if (error) {
        console.error('addOffer error:', error);
        return;
      }

      if (data) {
        const newOffer = mapOfferRow(data as Record<string, unknown>);
        set((state) => ({
          offers: {
            ...state.offers,
            [offer.requestId]: [...(state.offers[offer.requestId] || []), newOffer],
          },
        }));
      }
    } catch (err) {
      console.error('addOffer exception:', err);
    }
  },

  upvoteRequest: async (requestId, userId) => {
    if (!isSupabaseConfigured) return;

    // Find current state
    const req = get().requests.find((r) => r.id === requestId);
    if (!req) return;

    const hasUpvoted = req.upvotedBy.includes(userId);
    const newUpvotes = hasUpvoted ? req.upvotes - 1 : req.upvotes + 1;
    const newUpvotedBy = hasUpvoted
      ? req.upvotedBy.filter((id) => id !== userId)
      : [...req.upvotedBy, userId];

    // Optimistic update
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === requestId
          ? { ...r, upvotes: newUpvotes, upvotedBy: newUpvotedBy }
          : r
      ),
    }));

    try {
      const { error } = await supabase
        .from('requests')
        .update({
          upvotes: newUpvotes,
          upvoted_by: newUpvotedBy,
        })
        .eq('id', requestId);

      if (error) {
        console.error('upvoteRequest error:', error);
        // Revert optimistic update
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === requestId ? req : r
          ),
        }));
      }
    } catch (err) {
      console.error('upvoteRequest exception:', err);
      // Revert
      set((state) => ({
        requests: state.requests.map((r) =>
          r.id === requestId ? req : r
        ),
      }));
    }
  },

  addMessage: async (conversationId, content, senderId) => {
    if (!isSupabaseConfigured) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content,
        })
        .select()
        .single();

      if (error) {
        console.error('addMessage error:', error);
        return;
      }

      if (data) {
        const newMsg: Message = {
          id: data.id,
          conversationId: data.conversation_id,
          senderId: data.sender_id,
          content: data.content,
          createdAt: data.created_at,
        };
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: [...(state.messages[conversationId] || []), newMsg],
          },
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? { ...conv, lastMessage: content, lastMessageTime: newMsg.createdAt }
              : conv
          ),
        }));

        // Update conversation last message in DB
        await supabase
          .from('conversations')
          .update({
            last_message: content,
            last_message_time: newMsg.createdAt,
          })
          .eq('id', conversationId);
      }
    } catch (err) {
      console.error('addMessage exception:', err);
    }
  },

  startChat: async (userId, otherUserId) => {
    if (!isSupabaseConfigured) return;

    const { conversations } = get();
    const existing = conversations.find(
      (c) => c.participantIds.includes(userId) && c.participantIds.includes(otherUserId)
    );

    if (existing) {
      set({ currentPage: 'messages', selectedChatId: existing.id });
      get().fetchMessages(existing.id);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          participant_ids: [userId, otherUserId],
        })
        .select()
        .single();

      if (error) {
        console.error('startChat error:', error);
        return;
      }

      if (data) {
        // Fetch other user's profile
        let otherName = 'User';
        let otherInitials = 'U';
        let otherBio = '';

        const { data: profile } = await supabase
          .from('profiles')
          .select('name, bio')
          .eq('id', otherUserId)
          .single();

        if (profile) {
          otherName = (profile as Record<string, string>).name || 'User';
          otherInitials = getInitials(otherName);
          otherBio = (profile as Record<string, string>).bio || '';
        }

        const newConv: Conversation = {
          id: data.id,
          participantIds: data.participant_ids,
          lastMessage: undefined,
          lastMessageTime: undefined,
          otherName,
          otherInitials,
          otherBio,
        };

        set((state) => ({
          conversations: [newConv, ...state.conversations],
          messages: { ...state.messages, [newConv.id]: [] },
          currentPage: 'messages',
          selectedChatId: newConv.id,
        }));
      }
    } catch (err) {
      console.error('startChat exception:', err);
    }
  },
}));
