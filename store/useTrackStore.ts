import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LogEntry {
  id: string;
  date: string; // ISO string
  hours: number;
  note: string;
}

interface TrackState {
  requiredHours: number;
  startDate: string | null;
  logs: LogEntry[];
  
  // Actions
  setRequiredHours: (hours: number) => void;
  setStartDate: (date: string) => void;
  addLog: (log: Omit<LogEntry, 'id'>) => void;
  updateLog: (id: string, log: Partial<LogEntry>) => void;
  deleteLog: (id: string) => void;
  
  // Computed (Helper methods)
  getTotalRenderedHours: () => number;
  getHoursLeft: () => number;
}

export const useTrackStore = create<TrackState>()(
  persist(
    (set, get) => ({
      requiredHours: 600, // Default common OJT hours
      startDate: null,
      logs: [],

      setRequiredHours: (hours) => set({ requiredHours: hours }),
      
      setStartDate: (date) => set({ startDate: date }),

      addLog: (log) => set((state) => ({
        logs: [...state.logs, { ...log, id: Math.random().toString(36).substring(7) }]
      })),

      updateLog: (id, updatedLog) => set((state) => ({
        logs: state.logs.map((log) => log.id === id ? { ...log, ...updatedLog } : log)
      })),

      deleteLog: (id) => set((state) => ({
        logs: state.logs.filter((log) => log.id !== id)
      })),

      getTotalRenderedHours: () => {
        return get().logs.reduce((acc, log) => acc + log.hours, 0);
      },

      getHoursLeft: () => {
        const total = get().getTotalRenderedHours();
        return Math.max(0, get().requiredHours - total);
      },
    }),
    {
      name: 'ojtrack-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
