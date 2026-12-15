import {Navigate, useLocation, useNavigate} from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import {useState} from "react";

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
    const user = useAuthStore((s) => s.user);   // ← добавили

    const location = useLocation();
    const from = location.state?.from?.pathname ?? '/';
    const navigate = useNavigate();

    if (isViewMode) {
        if (!isAuth) {
            return <Navigate to="/login" replace />;
        }

        return (
            <div className="card auth-card">
                <h2>Профиль</h2>
                <div className="profile-info">
                    <p><strong>Имя:</strong> {user?.name ?? user?.username ?? '—'}</p>
                    <p><strong>Email:</strong> {user?.email ?? '—'}</p>
                    <p><strong>Логин:</strong> {user?.login ?? user?.loginName ?? '—'}</p>
                    {user?.role && <p><strong>Роль:</strong> {user.role}</p>}
                    {user?.id !== undefined && <p><strong>ID:</strong> {user.id}</p>}
                    {user?.created_at && (
                        <p><strong>Дата регистрации:</strong> {user.created_at}</p>
                    )}
                </div>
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
        // Убрали return <Navigate> из async-функции — это был баг,
        // редирект делает рендер ниже (isAuth → Navigate).
    };

    const switchMode = (newMode) => {
        setMode(newMode);
        setLocalError(null);
        clearError();
        navigate('/' + newMode, {replace: true});
    };

    if (isAuth) {
        return <Navigate to={from} replace />;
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
