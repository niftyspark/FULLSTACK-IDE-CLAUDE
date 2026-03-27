import { create } from 'zustand';
import type { ChatMessage } from '@shared/lib';

interface AIState {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingContent: string;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  updateStreamContent: (content: string) => void;
  setIsStreaming: (isStreaming: boolean) => void;
  clearChat: () => void;
  resetStreamContent: () => void;
}

export const useAIStore = create<AIState>((set) => ({
  messages: [],
  isStreaming: false,
  streamingContent: '',

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setMessages: (messages) => {
    set({ messages });
  },

  updateStreamContent: (content) => {
    set({ streamingContent: content });
  },

  setIsStreaming: (isStreaming) => {
    set({ isStreaming });
  },

  clearChat: () => {
    set({ messages: [], streamingContent: '' });
  },

  resetStreamContent: () => {
    set({ streamingContent: '' });
  },
}));
