import { create } from 'zustand';
import StudentsService from '../api/studentsApi';

const useStudentsStore = create((set, get) => ({
    students: [],
    student: null,
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),
    reset: () => set({ students: [], student: null, error: null }),

    fetchAll: async (filters) => {
        set({ isLoading: true, error: null });
        try {
            const students = await StudentsService.getAll(filters);
            set({ students });
        } catch (err) {
            set({ error: err });
            throw err;
        } finally {
            set({ isLoading: false });
        }
    },

    fetchOne: async (isu) => {
        set({ isLoading: true, error: null });
        try {
            const student = await StudentsService.getByIsu(isu);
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
            set({ students: [...get().students, created] });
            return created;
        } catch (err) {
            set({ error: err });
            throw err;
        }
    },

    update: async (isu, student) => {
        set({ error: null });
        try {
            const updated = await StudentsService.update(isu, student);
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
