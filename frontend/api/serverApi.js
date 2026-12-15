
import { cookies } from 'next/headers';

const API_URL =
    process.env.API_INTERNAL_URL ||
    'http://localhost:9080/api';

export async function serverGet(path) {
    const cookieStore = await cookies();

    const cookieHeader = cookieStore
        .getAll()
        .map(cookie => `${cookie.name}=${cookie.value}`)
        .join('; ');

    const response = await fetch(`${API_URL}${path}`, {
        method: 'GET',
        headers: {
            Cookie: cookieHeader
        },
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
