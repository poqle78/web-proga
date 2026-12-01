import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStudentsStore from '../store/studentsStore.js';

export default function StudentForm() {
    const navigate = useNavigate();
    const addStudent = useStudentsStore((s) => s.add);

    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        name: '',
        group: '',
        isu: '',
        dormitory: '',
        room: '',
        check_in: '',
        is_foreigner: false,
        notes: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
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
            await addStudent(payload);
            navigate('/');
        } catch (err) {
            console.error(err);

            if (err.response?.status === 409) {
                setError('Студент с таким ИСУ ID уже существует.');
            } else {
                setError('Не удалось добавить студента.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2>Добавление студента</h2>
            <form onSubmit={handleSubmit} className="filters">

                <div>
                    <label>ФИО *</label>
                    <input
                        required
                        type="text"
                        name="name"
                        pattern="^\s*\S{2,}(\s+\S{2,})+\s*$"
                        title="Введите минимум два слова, каждое не короче 2 символов"
                        value={formData.name}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Группа *</label>
                    <input
                        required
                        type="text"
                        name="group"
                        placeholder="P3120"
                        pattern="[A-Z][1-9][1-4][0-9]{2}"
                        minLength="5"
                        maxLength="5"
                        title="Формат: заглавная латинская буква, затем 4 цифры"
                        value={formData.group}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>ИСУ ID *</label>
                    <input
                        required
                        type="number"
                        name="isu"
                        min="100000"
                        max="999999"
                        title="ИСУ ID должен состоять из 6 цифр"
                        value={formData.isu}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Общежитие *</label>
                    <input
                        required
                        type="number"
                        name="dormitory"
                        min="1"
                        max="99"
                        title="Номер общежития от 1 до 99"
                        value={formData.dormitory}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Комната *</label>
                    <input
                        required
                        type="number"
                        name="room"
                        min="1"
                        max="9999"
                        title="Номер комнаты от 1 до 9999"
                        value={formData.room}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Срок заселения *</label>
                    <input
                        required
                        type="date"
                        name="check_in"
                        max={today}
                        title="Дата заселения не может быть в будущем"
                        value={formData.check_in}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Иностранный студент</label>
                    <input
                        type="checkbox"
                        name="is_foreigner"
                        checked={formData.is_foreigner}
                        onChange={handleChange}
                        style={{ width: 'auto', height: 'auto', marginTop: '10px' }}
                    />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                    <label>Заметки</label>
                    <textarea
                        name="notes"
                        rows="3"
                        value={formData.notes}
                        onChange={handleChange}
                    />
                </div>

                {error && <div className="error" style={{ gridColumn: '1 / -1' }}>{error}</div>}

                <div className="actions" style={{ gridColumn: '1 / -1', marginTop: '16px' }}>
                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Сохранение...' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => navigate('/')} disabled={isSubmitting}>
                        Отмена
                    </button>
                </div>
            </form>
        </div>
    );
}