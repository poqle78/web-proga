import { useEffect } from "react";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import useAuthStore from './store/authStore';
import AuthForm from './components/AuthForm';
import StudentsPage from './components/StudentPage';


export default function MyApp() {
  useEffect(() => {
    useAuthStore.getState().checkAuth();
  }, []);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthForm />} />
        <Route path="/" element={<StudentsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
