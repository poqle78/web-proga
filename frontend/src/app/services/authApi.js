import { instance } from "./api.config.js";

const AuthService = {
    register(username, email, password) {
        return instance.post("/auth/register", {username, email, password})
    },

    login(login, password) {
        return instance.post("/auth/login", {login, password})
    },

    refreshToken() {
        return instance.post("/auth/refresh");
    },

    logout() {
        return instance.post("/auth/logout")
    },

    /** @returns {Promise<import('../models/user').User>} */
    me() {
        return instance.get('/auth/me').then(response => response.data);
    }
};

export default AuthService;
