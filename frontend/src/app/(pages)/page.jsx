
import { serverGet } from '@/server/services/serverApi';
import StudentsPage from '@/app/components/StudentPage';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
    let initialData = null;

    try {
        initialData = await serverGet(
            '/students?page=0&size=15'
        );
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            redirect('/login');
        }
        else {
            console.error('Ошибка SSR:', error.message);
        }
    }

    return (
        <StudentsPage initialData={initialData} />
    );
}
