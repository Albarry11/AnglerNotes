import {create} from 'zustand';

interface PedometerState {
  steps: number;
  incrementSteps: (steps: number) => void;
  resetSteps: () => void;
}

export const usePedometerStore = create<PedometerState>(set => ({
  steps: 0,
  incrementSteps: steps => set(state => ({steps: state.steps + steps})),
  resetSteps: () => set({steps: 0}),
}));
