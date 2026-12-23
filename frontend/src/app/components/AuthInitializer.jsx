
'use client';

import { useEffect } from 'react';
import useAuthStore from '@/app/services/authStore';

export default function AuthInitializer({ children }) {
    const checkAuth = useAuthStore(state => state.checkAuth);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return children;
}
