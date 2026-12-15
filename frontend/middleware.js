
import { NextResponse } from 'next/server';

const protectedRoutes = [
    '/',
    '/profile',
    '/students'
];

export function middleware(request) {
    const { pathname } = request.nextUrl;

    const isProtected = protectedRoutes.some((route) => {
        return pathname === route ||
            pathname.startsWith(route + '/');
    });

    if (!isProtected) {
        return NextResponse.next();
    }

    const hasSession = request.cookies.size > 0;

    if (!hasSession) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);

        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/',
        '/profile/:path*',
        '/students/:path*'
    ]
};
