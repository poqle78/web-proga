
'use client';

export default function ErrorPage({ error, reset }) {
    return (
        <div className="card">
            <h2>Произошла ошибка</h2>

            <p className="error">
                {error.message || 'Не удалось загрузить страницу'}
            </p>

            <button onClick={() => reset()}>
                Попробовать снова
            </button>
        </div>
    );
}
