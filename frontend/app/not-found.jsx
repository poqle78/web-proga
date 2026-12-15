
import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="card">
            <h2>404 — Страница не найдена</h2>

            <p className="muted">
                Запрашиваемая страница или студент не существуют.
            </p>

            <Link href="/">
                Вернуться к списку студентов
            </Link>
        </div>
    );
}
