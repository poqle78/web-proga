import { requireSession } from '@/server/middleware/auth';

export function proxy(request) {
    return requireSession(request);
}

export const config = {
    matcher: [
        '/',
        '/profile/:path*',
        '/students/:path*'
    ]
};
