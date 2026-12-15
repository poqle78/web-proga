import { useEffect } from "react";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import useAuthStore from './store/authStore';
import AuthForm from './components/AuthForm';
import StudentsPage from './components/StudentPage';
import StudentForm from './components/StudentForm';

export default function MyApp() {
    useEffect(() => {
        useAuthStore.getState().checkAuth();
    }, []);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<AuthForm />} />
                <Route path="/register" element={<AuthForm auth_mode='register'/>} />
                <Route path="/profile" element={<AuthForm isViewMode />} />
                <Route path="/" element={<StudentsPage />} />
                <Route path="/students/new" element={<StudentForm />} />
                <Route path="/students/:isu/edit" element={<StudentForm />} />
                <Route path="/students/:isu" element={<StudentForm />} />
            </Routes>
        </BrowserRouter>
    );
}