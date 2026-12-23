'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import useStudentsStore from '@/app/services/studentsStore.js';
import useAuthStore from '@/app/services/authStore';
import { STUDENTS_PAGE_SIZE } from '@/app/models/student';
import { StudentFilters } from './StudentFilters';
import { StudentsTable } from './StudentTable';
import { BehaviorSubject, combineLatest, interval, merge, EMPTY, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map, startWith, takeUntil } from 'rxjs/operators';

const POLLING_INTERVAL_MS = 10000;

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

function isEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export default function StudentsPage({ initialData }) {
  const router = useRouter();

  const navigate = useCallback(
      (path) => router.push(path),
      [router]
  );

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(0);
  const [sorting, setSorting] = useState([]);

  const students = useStudentsStore((s) => s.students);
  const hasNext = useStudentsStore((s) => s.hasNext);
  const loading = useStudentsStore((s) => s.isLoading);
  const error = useStudentsStore((s) => s.error);

  const fetchAll = useStudentsStore((s) => s.fetchAll);
  const deleteStudent = useStudentsStore((s) => s.remove);
  const clearError = useStudentsStore((s) => s.clearError);
  const hasLoaded = useStudentsStore((s) => s.hasLoaded);
  const visibleStudents = hasLoaded ? students : initialData?.items ?? students;
  const canGoForward = hasLoaded ? hasNext : initialData?.hasNext ?? hasNext;

  const logout = useAuthStore((s) => s.logout);
  const isAuthInProgress = useAuthStore((s) => s.isAuthInProgress);
  const checkAuth = useAuthStore((s) => s.checkAuth);

  const filtersSubject = useRef(new BehaviorSubject({})).current;
  const pageSubject = useRef(new BehaviorSubject(0)).current;
  const sortingSubject = useRef(new BehaviorSubject([])).current;
  const reloadSubject = useRef(new BehaviorSubject(0)).current;
  const stopSubject = useRef(new Subject()).current;
  const isNavigatingRef = useRef(false);


  useEffect(() => {
    const handleAuthLogout = async () => {
      if (!isNavigatingRef.current) {
        isNavigatingRef.current = true;
        stopSubject.next('auth-logout');
        await navigate('/login');
      }
    };

    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, [navigate, stopSubject]);

  useEffect(() => {
    const params$ = combineLatest([filtersSubject, pageSubject, sortingSubject]).pipe(
        distinctUntilChanged((prev, curr) => isEqual(prev, curr)),
        map(([filters, currentPage, currentSorting]) => {
          const requestParams = { ...filters, page: currentPage, size: STUDENTS_PAGE_SIZE };
          const [sort] = currentSorting;
          if (sort) {
            requestParams.sortBy = sort.id;
            requestParams.sortDirection = sort.desc ? 'desc' : 'asc';
          }
          return requestParams;
        })
    );

    const updateTrigger$ = merge(
        reloadSubject,
        interval(POLLING_INTERVAL_MS)
    ).pipe(
        startWith(0),
        takeUntil(stopSubject)
    );

    const request$ = combineLatest([params$, updateTrigger$]).pipe(
      debounceTime(300),
      map(([requestParams]) => requestParams),
      switchMap((requestParams) => {
        if (isNavigatingRef.current) {
          return EMPTY;
        }
        
        clearError();
        return fetchAll(requestParams).catch(async (e) => {
          if (e.response?.status === 401) {
            if (!isNavigatingRef.current) {
              const isAuthenticated = await checkAuth();
              if (!isAuthenticated) {
                isNavigatingRef.current = true;
                stopSubject.next('auth-failure');
                await navigate('/login');
              }
            }
          }
        });
      }),
      takeUntil(stopSubject)
    );

    const subscription = request$.subscribe();
    return () => {
      subscription.unsubscribe();
      stopSubject.next('cleanup');
    };
  }, [filtersSubject, pageSubject, sortingSubject, reloadSubject, stopSubject, fetchAll, clearError, checkAuth, navigate]);

  const handleFilterChange = useCallback((patch) => {
    setDraftFilters((prev) => {
      const nextDraft = { ...prev, ...patch };
      filtersSubject.next(buildFilters(nextDraft));
      pageSubject.next(0);
      setPage(0);
      return nextDraft;
    });
  }, [filtersSubject, pageSubject]);

  const handleSortingChange = useCallback((updater) => {
    setSorting((old) => {
      const newSorting = typeof updater === 'function' ? updater(old) : updater;
      sortingSubject.next(newSorting);
      pageSubject.next(0);
      setPage(0);
      return newSorting;
    });
  }, [sortingSubject, pageSubject]);

  const handleApplyFilters = useCallback(() => {
    pageSubject.next(0);
    setPage(0);
    reloadSubject.next(reloadSubject.value + 1);
  }, [pageSubject, reloadSubject]);

  const handleResetFilters = useCallback(() => {
    setDraftFilters(EMPTY_FILTERS);
    filtersSubject.next({});
    pageSubject.next(0);
    setPage(0);
  }, [filtersSubject, pageSubject]);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
    pageSubject.next(newPage);
  }, [pageSubject]);

  const handleDelete = useCallback(
      async (isu) => {
        const ok = window.confirm('Вы уверены, что хотите удалить этого студента?');
        if (!ok) return;

        try {
          await deleteStudent(isu);
          reloadSubject.next(reloadSubject.value + 1);
        } catch (e) {
          console.error('Ошибка удаления студента:', e);
        }
      },
      [deleteStudent, reloadSubject],
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleProfile = async () => {
  await navigate('/profile');

};
  return (
      <>
        <div className="page-head">
          <h1>Студенты</h1>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={() => navigate('/students/new')}>
              + Добавить студента
            </button>

            <button
                type="button"
                className="btn-profile"
                onClick={handleProfile}
                disabled={isAuthInProgress}
            >
              {isAuthInProgress ? 'Загружаю профиль...' : 'Профиль'}
            </button>

            <button
                type="button"
                className="btn-danger"
                onClick={handleLogout}
                disabled={isAuthInProgress}
            >
              {isAuthInProgress ? 'Выход...' : 'Выйти'}
            </button>
          </div>
        </div>

        <StudentFilters
            value={draftFilters}
            onChange={handleFilterChange}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
        />

        <div className="card table-wrap" style={{ opacity: loading ? 0.6 : 1 }}>
          <StudentsTable
              students={visibleStudents}
              sorting={sorting}
              onSortingChange={handleSortingChange}
              onDelete={handleDelete}
          />
          {!loading && !error && visibleStudents.length === 0 && (
              <div className="empty">Ничего не найдено</div>
          )}
        </div>

        {loading && <p className="muted">Загрузка…</p>}

        <div className="pager">
          <button
              type="button"
              className="btn-secondary"
              disabled={loading || page === 0}
              onClick={() => handlePageChange(Math.max(0, page - 1))}
          >
            ← Назад
          </button>
          <span className="muted">Страница {page + 1}</span>
          <button
              type="button"
              className="btn-secondary"
              disabled={loading || !canGoForward}
              onClick={() => handlePageChange(page + 1)}
          >
            Вперёд →
          </button>
        </div>
      </>
  );
}
