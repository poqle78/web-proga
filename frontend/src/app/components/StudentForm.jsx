'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, usePathname} from 'next/navigation';
import useStudentsStore from '@/app/services/studentsStore.js';

export default function StudentForm({ initialStudent = null }) {
    const { id: isu } = useParams();
    const router = useRouter();
    const pathname = usePathname();

    const navigate = useCallback(
        (path) => router.push(path),
        [router]
    );

    const isNewMode = !isu;
    const isViewMode = Boolean(isu) && !pathname.endsWith('/edit');
    const isEditMode = pathname.endsWith('/edit');

    const addStudent = useStudentsStore((s) => s.add);
    const updateStudent = useStudentsStore((s) => s.update);
    const fetchOne = useStudentsStore((s) => s.fetchOne);
    const studentFromStore = useStudentsStore((s) => s.student);

    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        name: '', group: '', isu: '', dormitory: '', room: '', check_in: '', is_foreigner: false, notes: ''
    });

    const [isFetching, setIsFetching] = useState(!!isu);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (initialStudent) {
            const student = initialStudent;

            setFormData({
                name: student.name || '',
                group: student.group || '',
                isu: student.isu || '',
                dormitory: student.dormitory || '',
                room: student.room || '',
                check_in: student.check_in || '',
                is_foreigner: student.is_foreigner || false,
                notes: student.notes || ''
            });

            setIsFetching(false);
            return;
        }

        if (isu) {
            fetchOne(isu)
                .catch(() => setError('Не удалось загрузить данные.'))
                .finally(() => setIsFetching(false));
        }
    }, [isu, fetchOne, initialStudent]);

    useEffect(() => {
        if (isu && studentFromStore && studentFromStore.isu.toString() === isu) {
            setFormData({
                name: studentFromStore.name || '',
                group: studentFromStore.group || '',
                isu: studentFromStore.isu || '',
                dormitory: studentFromStore.dormitory || '',
                room: studentFromStore.room || '',
                check_in: studentFromStore.check_in || '',
                is_foreigner: studentFromStore.is_foreigner || false,
                notes: studentFromStore.notes || ''
            });
        }
    }, [isu, studentFromStore]);

    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isViewMode) return;

        setIsSubmitting(true);
        setError(null);

        const payload = {
            name: formData.name.trim(),
            group: formData.group.trim(),
            isu: Number(formData.isu),
            dormitory: Number(formData.dormitory),
            room: Number(formData.room),
            check_in: formData.check_in,
            is_foreigner: formData.is_foreigner,
            notes: formData.notes.trim()
        };

        try {
            if (isEditMode) {
                await updateStudent(isu, payload);
                navigate(`/students/${isu}`);
            } else {
                await addStudent(payload);
                navigate('/');
            }
        } catch (err) {
            if (err.response?.status === 409) {
                setError('Студент с таким ИСУ ID уже существует.');
            } else {
                setError('Не удалось сохранить данные.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isFetching) return <div className="card" style={{margin: '20px'}}>Загрузка данных...</div>;

    const getTitle = () => {
        if (isNewMode) return 'Добавление студента';
        if (isEditMode) return 'Редактирование студента';
        return 'Досье студента';
    };

    return (
        <div className="card" style={{maxWidth: '800px', margin: '0 auto'}}>
            <h2>{getTitle()}</h2>
            <form onSubmit={handleSubmit} className="filters">

                <div>
                    <label>ФИО *</label>
                    <input required type="text" name="name" pattern="^\s*\S{2,}(\s+\S{2,})+\s*$"
                           title="Минимум два слова" value={formData.name} onChange={handleChange}
                           disabled={isViewMode}/>
                </div>

                <div>
                    <label>Группа *</label>
                    <input required type="text" name="group" pattern="[A-Z][1-9][1-4][0-9]{2}" minLength="5"
                           maxLength="5" title="Заглавная латинская буква и 4 цифры" value={formData.group}
                           onChange={handleChange} disabled={isViewMode}/>
                </div>

                <div>
                    <label>ИСУ ID *</label>
                    <input required type="number" name="isu" min="100000" max="999999" value={formData.isu}
                           onChange={handleChange} disabled={isViewMode || isEditMode}
                           title={isEditMode ? "ИСУ нельзя изменить" : ""}/>
                </div>

                <div>
                    <label>Общежитие *</label>
                    <input required type="number" name="dormitory" min="1" max="99" value={formData.dormitory}
                           onChange={handleChange} disabled={isViewMode}/>
                </div>

                <div>
                    <label>Комната *</label>
                    <input required type="number" name="room" min="1" max="9999" value={formData.room}
                           onChange={handleChange} disabled={isViewMode}/>
                </div>

                <div>
                    <label>Срок заселения *</label>
                    <input required type="date" name="check_in" max={today} value={formData.check_in}
                           onChange={handleChange} disabled={isViewMode}/>
                </div>

                <div>
                    <label>Иностранный студент</label>
                    <input type="checkbox" name="is_foreigner" checked={formData.is_foreigner} onChange={handleChange}
                           disabled={isViewMode} style={{width: 'auto', height: 'auto', marginTop: '10px'}}/>
                </div>

                <div style={{gridColumn: '1 / -1'}}>
                    <label>Заметки</label>
                    <textarea name="notes" rows="3" value={formData.notes} onChange={handleChange}
                              disabled={isViewMode}/>
                </div>

                {error && <div className="error" style={{gridColumn: '1 / -1'}}>{error}</div>}

                <div className="actions" style={{gridColumn: '1 / -1', marginTop: '16px'}}>

                    {isViewMode ? (
                        <button type="button" onClick={() => navigate(`/students/${isu}/edit`)}>
                            Редактировать
                        </button>
                    ) : (
                        <button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Сохранение...' : (isEditMode ? 'Сохранить изменения' : 'Создать')}
                        </button>
                    )}

                    <button type="button" className="btn-secondary" onClick={() => navigate('/')}
                            disabled={isSubmitting}>
                        Назад
                    </button>
                </div>
            </form>
        </div>
    );
}