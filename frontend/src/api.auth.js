import { instance } from "./api.config.js";

const AuthService = {
    register(username, email, password) {
        return instance.post("/auth//register", {username, email, password})
    },

    login(login, password) {
        return instance.post("/auth/login", {login, password})
    },

    refreshToken() {
        return instance.get("/auth//refresh");
    },

    logout() {
        return instance.post("/auth//logout")
    }
};

export default AuthService;
