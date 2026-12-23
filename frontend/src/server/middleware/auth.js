import { NextResponse } from 'next/server';

export function requireSession(request) {
    // Java validates the tokens. The proxy only checks for a session cookie.
    const { cookies, nextUrl } = request;
    if (cookies.get('access_token')?.value || cookies.get('refresh_token')?.value) {
        return NextResponse.next();
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
}
