import {create} from 'zustand';
import AuthService from '../api/authApi.js';

function errorMessage(err, fallback) {
    if (!err?.response) {
        return 'Сервер недоступен. Проверьте подключение и попробуйте позже.';
    }
    const {status, data} = err.response;
    if (data?.message) return data.message;
    if (status === 401) return 'Неверный логин или пароль';
    if (status === 403) return 'Недостаточно прав';
    if (status === 409) return 'Такой пользователь уже существует';
    if (status === 400 || status === 422) return 'Данные не прошли проверку';
    if (status >= 500) return 'Внутренняя ошибка сервера, попробуйте позже';
    return fallback;
}

const useAuthStore = create((set, get) => ({
    isAuth: false, isAuthInProgress: false, isInitialized: false, error: null, user: null,

    clearError() {
        set({error: null});
    },

    async me() {
        if (!get().isAuth) return;
        set({user: null});
        try {
            const user = await AuthService.me();
            set({user: user})
        } catch (err) {
            console.log(err);
            set({error: errorMessage(err, 'Не удалось получить пользователя')});
        }
    },

    async register(username, email, password) {
        set({isAuthInProgress: true, error: null, user: null});
        try {
            await AuthService.register(username, email, password);
            await AuthService.login(email, password);
            set({isAuth: true});
            await get().me();
        } catch (err) {
            console.log(err);
            set({error: errorMessage(err, 'Не удалось зарегистрироваться')});
        } finally {
            set({isAuthInProgress: false});
        }
    },

    async login(login, password) {
        set({isAuthInProgress: true, error: null, user: null});
        try {
            await AuthService.login(login, password);
            set({isAuth: true});
            await get().me();
        } catch (err) {
            console.log(err);
            set({error: errorMessage(err, 'Не удалось войти')});
        } finally {
            set({isAuthInProgress: false});
        }
    },

    async checkAuth() {
        if (get().isAuthInProgress || get().isInitialized) return;

        set({isAuthInProgress: true});
        try {
            await AuthService.refreshToken();
            set({isAuth: true});
            await get().me();
        } catch {
            set({isAuth: false});
        } finally {
            set({isAuthInProgress: false, isInitialized: true});
        }
    },

    async logout() {
        set({isAuthInProgress: true, error: null});
        try {
            await AuthService.logout();
            set({isAuth: false, user: null});
        } catch (err) {
            console.log(err);
            set({error: errorMessage(err, 'Не удалось выйти')});
        } finally {
            set({isAuthInProgress: false});
        }
    },
}));

export default useAuthStore;
