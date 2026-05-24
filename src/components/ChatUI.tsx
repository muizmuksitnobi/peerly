'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Search, MessageCircle } from 'lucide-react';
import { usePeerlyStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { formatTime } from '@/lib/types';

export default function ChatUI() {
  const { conversations, messages, addMessage, selectedChatId, navigateTo, fetchConversations, fetchMessages, loadingConversations } = usePeerlyStore();
  const { user } = useAuth();
  const [inputValue, setInputValue] = useState('');
  const [searchConv, setSearchConv] = useState('');

  // Fetch conversations on mount
  useEffect(() => {
    if (user) {
      fetchConversations(user.id);
    }
  }, [user, fetchConversations]);

  // Fetch messages when a conversation is selected
  useEffect(() => {
    if (selectedChatId) {
      fetchMessages(selectedChatId);
    }
  }, [selectedChatId, fetchMessages]);

  const myConversations = conversations;

  const filteredConvs = searchConv
    ? myConversations.filter((c) => {
        const name = c.otherName || 'User';
        return name.toLowerCase().includes(searchConv.toLowerCase());
      })
    : myConversations;

  const activeConv = myConversations.find((c) => c.id === selectedChatId);
  const activeMessages = activeConv ? messages[activeConv.id] || [] : [];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeConv || !user) return;
    await addMessage(activeConv.id, inputValue.trim(), user.id);
    setInputValue('');
  };

  return (
    <div className="flex h-[calc(100vh-56px-64px)] lg:h-[calc(100vh-56px)] overflow-hidden">
      {/* Conversations List */}
      <div
        className={`w-full lg:w-80 bg-peerly-card border-r border-peerly-border flex flex-col shrink-0 ${
          activeConv ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-peerly-border">
          <h2 className="text-lg font-bold text-peerly-text mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-peerly-text-secondary" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchConv}
              onChange={(e) => setSearchConv(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 transition-all"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {loadingConversations ? (
            <div className="flex justify-center py-12">
              <div className="w-5 h-5 border-2 border-peerly-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredConvs.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="w-14 h-14 rounded-full bg-peerly-bg flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-7 h-7 text-peerly-text-secondary" />
              </div>
              <p className="text-sm font-medium text-peerly-text-secondary">No conversations yet</p>
              <p className="text-xs text-peerly-text-secondary mt-1">Start chatting by making an offer on a request</p>
            </div>
          ) : (
            filteredConvs.map((conv) => {
              const isSelected = conv.id === selectedChatId;
              return (
                <button
                  key={conv.id}
                  onClick={() => navigateTo('messages', conv.id)}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 transition-all duration-200 hover:bg-peerly-bg ${
                    isSelected ? 'bg-peerly-primary-light' : ''
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-peerly-primary-light flex items-center justify-center text-sm font-semibold text-peerly-primary-hover shrink-0">
                    {conv.otherInitials || 'U'}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium text-peerly-text truncate">{conv.otherName || 'User'}</p>
                    <p className="text-xs text-peerly-text-secondary truncate">{conv.lastMessage || 'No messages yet'}</p>
                  </div>
                  {conv.lastMessageTime && (
                    <span className="text-[10px] text-peerly-text-secondary shrink-0">
                      {formatTime(conv.lastMessageTime)}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div
        className={`flex-1 flex flex-col bg-peerly-bg ${
          activeConv ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {activeConv ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-5 py-3.5 bg-peerly-card border-b border-peerly-border shadow-sm">
              <button
                onClick={() => navigateTo('messages', null)}
                className="lg:hidden text-peerly-text-secondary hover:text-peerly-text transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-peerly-primary-light flex items-center justify-center text-sm font-semibold text-peerly-primary-hover">
                {activeConv.otherInitials || 'U'}
              </div>
              <div>
                <p className="text-sm font-semibold text-peerly-text">{activeConv.otherName || 'User'}</p>
                {activeConv.otherBio && (
                  <p className="text-xs text-peerly-text-secondary">{activeConv.otherBio}</p>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <AnimatePresence>
                {activeMessages.map((msg) => {
                  const isMine = user ? msg.senderId === user.id : false;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                          isMine
                            ? 'bg-peerly-primary text-white rounded-br-lg'
                            : 'bg-peerly-card text-peerly-text shadow-sm rounded-bl-lg'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <p
                          className={`text-[10px] mt-1.5 ${
                            isMine ? 'text-green-100' : 'text-peerly-text-secondary'
                          }`}
                        >
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {activeMessages.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-12 h-12 rounded-full bg-peerly-card flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <MessageCircle className="w-6 h-6 text-peerly-text-secondary" />
                  </div>
                  <p className="text-sm text-peerly-text-secondary">Start the conversation!</p>
                </div>
              )}
            </div>

            {/* Input - Fixed at bottom */}
            <form onSubmit={handleSend} className="p-4 bg-peerly-card border-t border-peerly-border">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-3 bg-peerly-bg border border-peerly-border rounded-xl text-sm text-peerly-text placeholder:text-peerly-text-secondary focus:outline-none focus:ring-2 focus:ring-peerly-primary/30 transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="w-11 h-11 flex items-center justify-center bg-peerly-primary hover:bg-peerly-primary-hover text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-peerly-card flex items-center justify-center mx-auto mb-4 shadow-sm">
                <MessageCircle className="w-8 h-8 text-peerly-text-secondary" />
              </div>
              <p className="text-lg font-medium text-peerly-text-secondary">No conversation selected</p>
              <p className="text-sm text-peerly-text-secondary mt-1">Choose from your conversations or start a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
