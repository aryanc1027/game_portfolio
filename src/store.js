import { create } from 'zustand';

export const usePageStore = create((set) => ({
  characterState: 'Idle',
  setCharacterState: (characterState) => set({ characterState }),

  isIntroComplete: false,
  completeIntro: () => set({ isIntroComplete: true }),

  hasMoved: false,
  markMoved: () => set({ hasMoved: true }),

  // Campsite activities on the hub's ground.
  foundLanternIds: [],
  findLantern: (id) =>
    set((state) =>
      state.foundLanternIds.includes(id)
        ? state
        : { foundLanternIds: [...state.foundLanternIds, id] }
    ),
  goalsScored: 0,
  scoreGoal: () => set((state) => ({ goalsScored: state.goalsScored + 1 })),
  hubMessage: null,
  showHubMessage: (text) => set({ hubMessage: { text } }),
}));
