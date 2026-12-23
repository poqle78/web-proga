
import { cookies } from 'next/headers';

const API_URL =
    process.env.API_INTERNAL_URL ||
    'http://localhost:9080/api';

export function serverGet(path) {
    return serverRequest(path, 'GET');
}

export function serverQuery(path, filters) {
    return serverRequest(path, 'QUERY', filters);
}

async function serverRequest(path, method, data) {
    const cookieStore = await cookies();

    const cookieHeader = cookieStore
        .getAll()
        .map(cookie => `${cookie.name}=${cookie.value}`)
        .join('; ');

    const headers = { Cookie: cookieHeader };
    if (data !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: JSON.stringify(data),
        cache: 'no-store'
    });

    if (!response.ok) {
        const error = new Error(
            `Ошибка API: ${response.status}`
        );

        error.status = response.status;
        throw error;
    }

    return response.json();
}
