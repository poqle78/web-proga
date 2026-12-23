
import { instance } from './api.config.js';

const StudentsService = {
    /** @returns {Promise<import('../models/student').StudentPage>} */
    getAll(filters = {}, signal) {
        return instance.request({
            method: 'QUERY',
            url: '/students',
            data: filters,
            signal
        }).then(response => response.data);
    },

    add(student) {
        return instance.post('/students', student)
            .then(response => response.data);
    },

    put(isu, student) {
        return instance.put(`/students/${isu}`, student)
            .then(response => response.data);
    },

    patch(isu, student) {
        return instance.patch(`/students/${isu}`, student)
            .then(response => response.data);
    },

    /** @returns {Promise<import('../models/student').Student>} */
    get(isu) {
        return instance.get(`/students/${isu}`)
            .then(response => response.data);
    },

    remove(isu) {
        return instance.delete(`/students/${isu}`)
            .then(response => response.data);
    }
};

export default StudentsService;
