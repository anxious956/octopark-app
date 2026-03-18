import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

interface AiState {
  isOpen: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  isOllamaOnline: boolean;
  selectedModel: string;
  availableModels: string[];
  error: string | null;

  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  addMessage: (message: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setLoading: (loading: boolean) => void;
  setOllamaOnline: (online: boolean) => void;
  setSelectedModel: (model: string) => void;
  setAvailableModels: (models: string[]) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
}

export const useAiStore = create<AiState>((set) => ({
  isOpen: false,
  messages: [],
  isLoading: false,
  isOllamaOnline: false,
  selectedModel: "",
  availableModels: [],
  error: null,

  setOpen: (isOpen) => set({ isOpen }),
  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),

  addMessage: (message) =>
    set((s) => ({ messages: [...s.messages, message], error: null })),

  updateLastAssistantMessage: (content) =>
    set((s) => {
      const msgs = [...s.messages];
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === "assistant") {
        msgs[lastIdx] = { ...msgs[lastIdx], content, isStreaming: true };
      }
      return { messages: msgs };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setOllamaOnline: (isOllamaOnline) => set({ isOllamaOnline }),
  setSelectedModel: (selectedModel) => set({ selectedModel }),
  setAvailableModels: (availableModels) => set({ availableModels }),
  setError: (error) => set({ error }),

  clearMessages: () => set({ messages: [], error: null }),
}));
