import { create } from 'zustand';
import StudentsService from '../api/studentsApi';

const EMPTY_LIST = {
    students: [],
    page: 0,
    size: 0,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasLoaded: false,
};

let fetchAllSeq = 0;

const useStudentsStore = create((set, get) => ({
    ...EMPTY_LIST,
    student: null,
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),
    reset: () => set({ ...EMPTY_LIST, student: null, error: null }),

    fetchAll: async (filters) => {
        const seq = ++fetchAllSeq;
        set({ isLoading: true, error: null });
        try {
            const data = await StudentsService.getAll(filters);
            if (seq === fetchAllSeq) {
                set({
                    students: data.items ?? [],
                    page: data.page ?? 0,
                    size: data.size ?? 0,
                    totalElements: data.totalElements ?? 0,
                    totalPages: data.totalPages ?? 0,
                    hasNext: Boolean(data.hasNext),
                    hasLoaded: true,
                });
            }
            return data;
        } catch (err) {
            if (seq === fetchAllSeq) set({ error: err });
            throw err;
        } finally {
            if (seq === fetchAllSeq) set({ isLoading: false });
        }
    },

    fetchOne: async (isu) => {
        set({ isLoading: true, error: null });
        try {
            const student = await StudentsService.get(isu);
            set({ student });
        } catch (err) {
            set({ error: err });
            throw err;
        } finally {
            set({ isLoading: false });
        }
    },

    add: async (student) => {
        set({ error: null });
        try {
            const created = await StudentsService.add(student);
            return created;
        } catch (err) {
            set({ error: err });
            throw err;
        }
    },

    update: async (isu, student) => {
        set({ error: null });
        try {
            const updated = await StudentsService.put(isu, student);
            set({
                students: get().students.map(s => s.isu === isu ? updated : s),
                student: get().student?.isu === isu ? updated : get().student,
            });
            return updated;
        } catch (err) {
            set({ error: err });
            throw err;
        }
    },

    remove: async (isu) => {
        set({ error: null });
        try {
            await StudentsService.remove(isu);
            set({ students: get().students.filter(s => s.isu !== isu) });
        } catch (err) {
            set({ error: err });
            throw err;
        }
    },
}));

export default useStudentsStore;
