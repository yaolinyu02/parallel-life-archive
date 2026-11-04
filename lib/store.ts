// ============================================
// 平行人生档案馆 - 全局状态 v0.3
// v0.2：编辑缓冲机制
// v0.3：localStorage 持久化（persist 中间件）
// ============================================

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Character, Timeline, Branch, ChanceEvent, LifeReview, LifeRecord, Person } from "./types";

interface AppState {
  character: Character | null;
  timeline: Timeline | null;
  branches: Branch[];
  currentBranchId: string | null;
  compareBranchIds: string[];
  records: LifeRecord[];
  currentRecordId: string | null;

  // 编辑状态
  editMode: boolean;
  pendingChances: ChanceEvent[] | null;
  pendingPersons: Person[] | null;

  // 一生回望
  lifeReview: LifeReview | null;

  setCharacter: (c: Character) => void;
  setTimeline: (t: Timeline) => void;
  setBranches: (b: Branch[]) => void;
  setLifeReview: (r: LifeReview) => void;
  setCurrentBranch: (id: string) => void;
  toggleCompareBranch: (id: string) => void;

  enterEditMode: () => void;
  cancelEdit: () => void;
  insertChance: (c: ChanceEvent) => void;
  removeChance: (id: string) => void;
  updatePendingPerson: (person: Person) => void;
  removePendingPerson: (id: string) => void;
  applyEdit: () => void;

  saveCurrentAsRecord: () => string | null;
  replaceTimelineAndSave: (timeline: Timeline, lifeReview: LifeReview) => void;
  loadRecord: (id: string) => void;
  deleteRecord: (id: string) => void;

  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      character: null,
      timeline: null,
      branches: [],
      currentBranchId: null,
      compareBranchIds: [],
      editMode: false,
      pendingChances: null,
      pendingPersons: null,
      lifeReview: null,
      records: [],
      currentRecordId: null,

      setCharacter: (c) => set({ character: c }),

      setTimeline: (t) =>
        set({
          timeline: t,
          currentBranchId: t.branchId,
        }),

      setBranches: (b) => set({ branches: b }),
      setLifeReview: (r) => set({ lifeReview: r }),

      saveCurrentAsRecord: () => {
        const state = get();
        if (!state.character || !state.timeline) return null;
        const id = `rec_${Date.now()}`;
        const record: LifeRecord = {
          id,
          character: state.character,
          timeline: state.timeline,
          lifeReview: state.lifeReview,
          createdAt: Date.now(),
        };
        set({
          records: [record, ...state.records],
          currentRecordId: id,
        });
        return id;
      },

      replaceTimelineAndSave: (timeline, lifeReview) => {
        const state = get();
        if (!state.character) return;
        const id = `rec_${Date.now()}`;
        const record: LifeRecord = {
          id,
          character: state.character,
          timeline,
          lifeReview,
          createdAt: Date.now(),
        };
        set({
          timeline,
          lifeReview,
          currentBranchId: timeline.branchId,
          records: [record, ...state.records],
          currentRecordId: id,
        });
      },

      loadRecord: (id) => {
        const record = get().records.find((r) => r.id === id);
        if (!record) return;
        set({
          character: record.character,
          timeline: record.timeline,
          lifeReview: record.lifeReview,
          currentRecordId: id,
        });
      },

      deleteRecord: (id) =>
        set((state) => {
          const nextRecords = state.records.filter((r) => r.id !== id);
          const isCurrent = state.currentRecordId === id;
          return {
            records: nextRecords,
            currentRecordId: isCurrent ? null : state.currentRecordId,
            character: isCurrent ? null : state.character,
            timeline: isCurrent ? null : state.timeline,
            lifeReview: isCurrent ? null : state.lifeReview,
          };
        }),

      setCurrentBranch: (id) => set({ currentBranchId: id }),

      toggleCompareBranch: (id) =>
        set((state) => {
          const exists = state.compareBranchIds.includes(id);
          if (exists) {
            return {
              compareBranchIds: state.compareBranchIds.filter((x) => x !== id),
            };
          }
          if (state.compareBranchIds.length >= 3) {
            return state;
          }
          return { compareBranchIds: [...state.compareBranchIds, id] };
        }),

      enterEditMode: () => {
        const timeline = get().timeline;
        if (!timeline) return;
        // 若已在编辑模式，不覆盖 pendingChances
        if (get().editMode) return;
        set({
          editMode: true,
          pendingChances: [...timeline.chances],
          pendingPersons: [...timeline.persons],
        });
      },

      cancelEdit: () =>
        set({
          editMode: false,
          pendingChances: null,
          pendingPersons: null,
        }),

      insertChance: (c) =>
        set((state) => {
          if (!state.pendingChances) return state;
          return { pendingChances: [...state.pendingChances, c] };
        }),

      removeChance: (id) =>
        set((state) => {
          if (!state.pendingChances) return state;
          return {
            pendingChances: state.pendingChances.filter((c) => c.id !== id),
          };
        }),

      updatePendingPerson: (person) =>
        set((state) => {
          if (!state.pendingPersons) return state;
          return {
            pendingPersons: state.pendingPersons.map((p) =>
              p.id === person.id ? person : p
            ),
          };
        }),

      removePendingPerson: (id) =>
        set((state) => {
          if (!state.pendingPersons) return state;
          return {
            pendingPersons: state.pendingPersons.filter((p) => p.id !== id),
          };
        }),

      applyEdit: () =>
        set((state) => {
          if (!state.timeline || !state.pendingChances) return state;
          return {
            timeline: {
              ...state.timeline,
              chances: state.pendingChances,
              persons: state.pendingPersons || state.timeline.persons,
            },
            editMode: false,
            pendingChances: null,
            pendingPersons: null,
          };
        }),

      reset: () =>
        set({
          character: null,
          timeline: null,
          branches: [],
          currentBranchId: null,
          compareBranchIds: [],
          editMode: false,
          pendingChances: null,
          pendingPersons: null,
          lifeReview: null,
          records: [],
          currentRecordId: null,
        }),
    }),
    {
      name: "pla-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        character: state.character,
        timeline: state.timeline,
        lifeReview: state.lifeReview,
        branches: state.branches,
        currentBranchId: state.currentBranchId,
        records: state.records,
        currentRecordId: state.currentRecordId,
      }),
    }
  )
);
