
import './globals.css';
import AuthInitializer from '../src/components/AuthInitializer';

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
