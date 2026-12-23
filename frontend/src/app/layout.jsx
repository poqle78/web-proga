
import '@/styles.css';
import AuthInitializer from '@/app/components/AuthInitializer';

export const metadata = {
    title: 'Управление студентами',
    description: 'Система управления студентами общежития'
};

export default function RootLayout({ children }) {
    return (
        <html lang="ru">
        <body>
        <AuthInitializer>
            <main className="app-shell">
                {children}
            </main>
        </AuthInitializer>
        </body>
        </html>
    );
}
