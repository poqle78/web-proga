import { instance } from "./api.config.js";

const StudentsService = {
    getAll(filters) {
        return instance.get("/students", filters)
    },

    add(student) {
        return instance.post("/students", student)
    },

    put(isu, student) {
        return instance.put(`/students/${isu}`, student);
    },

    patch(isu, student) {
        return instance.patch(`/students/${isu}`, student);
    },

    get(isu) {
        return instance.get(`/students/${isu}`)
    },

    remove(isu) {
        return instance.delete(`/students/${isu}`)
    }
};

export default StudentsService;
