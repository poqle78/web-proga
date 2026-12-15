import { Suspense } from 'react';
import AuthForm from '../../src/components/AuthForm';

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="card">Загрузка...</div>}>
            <AuthForm auth_mode="register" />
        </Suspense>
    );
}