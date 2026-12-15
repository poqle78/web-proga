
import { notFound, redirect } from 'next/navigation';
import { serverGet } from '../../../../src/api/serverApi';
import StudentForm from '../../../../src/components/StudentForm';

export const dynamic = 'force-dynamic';

export default async function EditStudentPage({ params }) {
    const { id } = await params;

    let student;

    try {
        student = await serverGet(
            `/students/${encodeURIComponent(id)}`
        );
    } catch (error) {
        if (error.status === 401) {
            redirect('/login');
        }

        if (error.status === 404) {
            notFound();
        }

        throw error;
    }

    return <StudentForm initialStudent={student} />;
}
