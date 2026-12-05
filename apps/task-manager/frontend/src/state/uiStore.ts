import { create } from 'zustand';

type TabKey = 'prompt' | 'tasks';

interface UiState {
  activeTab: TabKey;
  selectedRunId?: string;
  setTab: (tab: TabKey) => void;
  setSelectedRun: (runId: string | undefined) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeTab: 'prompt',
  selectedRunId: undefined,
  setTab: (activeTab) => set({ activeTab }),
  setSelectedRun: (selectedRunId) => set({ selectedRunId }),
}));
