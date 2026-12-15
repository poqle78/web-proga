'use client';

import { useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    rowSortingFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table';

const features = tableFeatures({
    rowSortingFeature,
});

function formatDate(raw) {
    if (!raw) return '';
    const [y, m, d] = raw.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('ru-RU');
}

export function StudentsTable({ students, sorting, onSortingChange, onDelete }) {
    const router = useRouter();

    const navigate = useCallback(
        (path) => router.push(path),
        [router]
    );

    const columns = useMemo(
        () => [
            { accessorKey: 'name', header: 'ФИО' },
            { accessorKey: 'group', header: 'Группа' },
            { accessorKey: 'isu', header: 'ИСУ ID' },
            { accessorKey: 'dormitory', header: 'Общежитие' },
            { accessorKey: 'room', header: 'Комната' },
            {
                accessorKey: 'check_in',
                header: 'Срок заселения',
                cell: (info) => formatDate(info.getValue()),
            },
            {
                id: 'actions',
                header: 'Действия',
                enableSorting: false,
                cell: ({ row }) => (
                    <>
                        <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => navigate(`/students/${row.original.isu}`)}
                        >
                            Подробнее
                        </button>
                        <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => navigate(`/students/${row.original.isu}/edit`)}
                        >
                            Изменить
                        </button>
                        <button
                            type="button"
                            className="btn-danger btn-sm"
                            onClick={() => onDelete(row.original.isu)}
                        >
                            Удалить
                        </button>
                    </>
                ),
            },
        ],
        [navigate, onDelete],
    );

    const table = useTable({
        features,
        columns,
        data: students,
        getRowId: (row) => String(row.isu),
        manualSorting: true,
        enableMultiSort: false,
        enableSortingRemoval: true,
        sortDescFirst: false,
        state: { sorting },
        onSortingChange,
    });

    return (
        <table id="studsTable">
            <thead>
            {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                        <th key={header.id}>
                            {header.isPlaceholder ? null : (
                                <div
                                    style={{
                                        cursor: header.column.getCanSort() ? 'pointer' : undefined,
                                    }}
                                    onClick={header.column.getToggleSortingHandler()}
                                >
                                    <table.FlexRender header={header} />
                                    {{
                                        asc: ' ▲',
                                        desc: ' ▼',
                                    }[header.column.getIsSorted()] ?? null}
                                </div>
                            )}
                        </th>
                    ))}
                </tr>
            ))}
            </thead>
            <tbody>
            {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                    {row.getAllCells().map((cell) => (
                        <td
                            key={cell.id}
                            className={cell.column.id === 'name' ? 'truncate' : undefined}
                        >
                            <table.FlexRender cell={cell} />
                        </td>
                    ))}
                </tr>
            ))}
            </tbody>
        </table>
    );
}