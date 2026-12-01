import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStudentsStore from '../store/studentsStore.js';
import { StudentFilters } from './StudentFilters';
import { StudentsTable } from './StudentTable';

const PAGE_SIZE = 15;

const EMPTY_FILTERS = {
  name: '',
  group: '',
  isu: '',
  dormitory: '',
  room: '',
  check_in: '',
  is_foreigner: '',
  notes: '',
};

function buildFilters(draft) {
  const filters = {};

  const name = draft.name.trim();
  const group = draft.group.trim();
  const notes = draft.notes.trim();

  if (name) filters.name = name;
  if (group) filters.group = group;
  if (draft.dormitory) filters.dormitory = Number(draft.dormitory);
  if (draft.room) filters.room = Number(draft.room);
  if (draft.isu) filters.isu = Number(draft.isu);
  if (draft.check_in) filters.check_in = draft.check_in;
  if (draft.is_foreigner !== '') filters.is_foreigner = draft.is_foreigner === 'true';
  if (notes) filters.notes = notes;

  return filters;
}

export default function StudentsPage() {
  const navigate = useNavigate();

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState({});
  const [page, setPage] = useState(0);
  const [sorting, setSorting] = useState([]);
  const [students, setStudents] = useState([]);
  const [hasNext, setHasNext] = useState(false);
  const [reloadId, setReloadId] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getAllStudent = useStudentsStore((s) => s.fetchAll);
  const deleteStudent = useStudentsStore((s) => s.remove);
  const studentsStore = useStudentsStore((s) => s.students);

  useEffect(async () => {
    let active = true;

    const params = {
      ...appliedFilters,
      page,
      size: PAGE_SIZE,
    };

    const [sort] = sorting;
    if (sort) {
      params.sortBy = sort.id;
      params.sortDirection = sort.desc ? 'desc' : 'asc';
    }

    setLoading(true);
    setError('');

    await getAllStudent(params)
        .then(() => {
          if (!active) return;
          setStudents(studentsStore.items ?? []);
          setHasNext(Boolean(studentsStore.hasNext));
        })
        .catch((e) => {
          if (!active) return;
          console.error('Ошибка загрузки студентов:', e);
          setError(e?.message || 'Не удалось загрузить студентов. Попробуйте позже.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    return () => {
      active = false;
    };
  }, [appliedFilters, page, sorting, reloadId, getAllStudent]);

  const handleSortingChange = useCallback((updater) => {
    setSorting((old) => (typeof updater === 'function' ? updater(old) : updater));
    setPage(0);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters(buildFilters(draftFilters));
    setPage(0);
    setReloadId((n) => n + 1);
  };

  const handleResetFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters({});
    setPage(0);
    setReloadId((n) => n + 1);
  };

  const handleDelete = useCallback(
      async (isu) => {
        const ok = window.confirm('Вы уверены, что хотите удалить этого студента?');
        if (!ok) return;

        try {
          await deleteStudent(isu);
          setReloadId((n) => n + 1);
        } catch (e) {
          console.error('Ошибка удаления студента:', e);
          setError(e?.message || 'Не удалось удалить студента.');
        }
      },
      [deleteStudent],
  );

  return (
      <>
        <div className="page-head">
          <h1>Студенты</h1>
          <button type="button" onClick={() => navigate('/students/new')}>
            + Добавить студента
          </button>
        </div>

        <StudentFilters
            value={draftFilters}
            onChange={(patch) => setDraftFilters((prev) => ({ ...prev, ...patch }))}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
        />

        {error && <p className="error">{error}</p>}

        <div className="card table-wrap" style={{ opacity: loading ? 0.6 : 1 }}>
          <StudentsTable
              students={students}
              sorting={sorting}
              onSortingChange={handleSortingChange}
              onDelete={handleDelete}
          />
          {!loading && !error && students.length === 0 && (
              <div className="empty">Ничего не найдено</div>
          )}
        </div>

        {loading && <p className="muted">Загрузка…</p>}

        <div className="pager">
          <button
              type="button"
              className="btn-secondary"
              disabled={loading || page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            ← Назад
          </button>
          <span className="muted">Страница {page + 1}</span>
          <button
              type="button"
              className="btn-secondary"
              disabled={loading || !hasNext}
              onClick={() => setPage((p) => p + 1)}
          >
            Вперёд →
          </button>
        </div>
      </>
  );
}