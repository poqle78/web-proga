'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useAuthStore from '../store/authStore.js';

export default function AuthForm({auth_mode = 'login', isViewMode = false}) {
    const [mode, setMode] = useState(auth_mode);
    const [loginName, setLoginName] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState(null);

    const login = useAuthStore((s) => s.login);
    const register = useAuthStore((s) => s.register);
    const clearError = useAuthStore((s) => s.clearError);
    const isLoading = useAuthStore((s) => s.isAuthInProgress);
    const storeError = useAuthStore((s) => s.error);
    const isAuth = useAuthStore((s) => s.isAuth);
    const user = useAuthStore((s) => s.user);

    const router = useRouter();
    const searchParams = useSearchParams();

    const from = searchParams.get('from') || '/';

    const isInitialized = useAuthStore(
        state => state.isInitialized
    );

    const checkAuth = useAuthStore(
        state => state.checkAuth
    );

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    useEffect(() => {
        if (!isInitialized) return;

        if (isViewMode && !isAuth) {
            router.replace('/login');
        } else if (isAuth && !isViewMode) {
            router.replace(from);
        }
    }, [isInitialized, isAuth, isViewMode, from, router]);

    const handleBack = async (e) => {
        router.push('/')
    }

    if (isViewMode) {
        if (!isInitialized || !isAuth) {
            return null;
        }

        return (
            <div className="card auth-card">
                <h2>Профиль</h2>
                <div className="profile-info">
                    {<p><strong>ID:</strong> {user.id}</p>}
                    <p><strong>Логин:</strong> {user?.username ?? '—'}</p>
                    <p><strong>Email:</strong> {user?.email ?? '—'}</p>
                    {user?.roles && <p><strong>Роли:</strong> {user.roles}</p>}
                </div>
                <button
                    type="button"
                    className="btn-back"
                    onClick={handleBack}
                > Назад
                </button>
            </div>
        );
    }

    const isLogin = mode === 'login';

    const validate = () => {
        if (!isLogin && name.trim().length < 2) {
            return 'Имя должно быть не короче 2 символов';
        }
        if (!/^\S+@\S+\.\S+$/.test(email) && email.length !== 0) {
            return 'Некорректный email';
        }
        if (password.length < 6) {
            return 'Пароль должен быть не короче 6 символов';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;
        setLocalError(null);

        const validationError = validate();
        if (validationError) {
            setLocalError(validationError);
            return;
        }

        if (isLogin) {
            await login(loginName, password);
        } else {
            await register(name, email, password);
        }
    };

    const switchMode = (newMode) => {
        setMode(newMode);
        setLocalError(null);
        clearError();
        router.replace('/' + newMode);
    };

    if (!isInitialized || isAuth) {
        return null;
    }

    return (
        <div className="card auth-card">
            <div className="actions">
                <button
                    type="button"
                    className={isLogin ? undefined : 'btn-secondary'}
                    onClick={() => switchMode('login')}
                >
                    Вход
                </button>
                <button
                    type="button"
                    className={isLogin ? 'btn-secondary' : undefined}
                    onClick={() => switchMode('register')}
                >
                    Регистрация
                </button>
            </div>

            {(localError || storeError) && (
                <p className="error">{localError ?? storeError}</p>
            )}

            <form onSubmit={handleSubmit}>
                {!isLogin && (
                    <div>
                        <input
                            type="text"
                            placeholder="username"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                )}
                {!isLogin && (
                    <div>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                )}
                {isLogin && (
                    <div>
                        <input
                            type="text"
                            placeholder="login"
                            value={loginName}
                            onChange={(e) => setLoginName(e.target.value)}
                        />
                    </div>
                )}
                <div>
                    <input
                        type="password"
                        placeholder="Пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Загрузка...' : isLogin ? 'Войти' : 'Зарегистрироваться'}
                </button>
            </form>
        </div>
    );
}
