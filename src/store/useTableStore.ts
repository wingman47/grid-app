import { create } from "zustand";
import { MiniApp, TableColumn, TableRow, UserTable } from "../types/table";

type TableStore = {
  apps: MiniApp[];
  tables: UserTable[];
  createApp: (name: string, accent?: string) => void;
  createTable: (
    appId: string,
    name: string,
    color: string,
    columns: Omit<TableColumn, "id">[]
  ) => void;
  deleteTable: (tableId: string) => void;
  addRow: (tableId: string, values: Omit<TableRow, "id">) => void;
  updateCell: (
    tableId: string,
    rowId: string,
    colId: string,
    value: string | number | boolean
  ) => void;
  deleteRow: (tableId: string, rowId: string) => void;
};

const uid = () => Math.random().toString(36).slice(2, 9);

const INITIAL_APPS: MiniApp[] = [
  { id: "app_gym", name: "GYM App", accent: "#16A34A" },
  { id: "app_tasks", name: "Daily Tasks", accent: "#2563EB" },
];

const INITIAL_TABLES: UserTable[] = [
  {
    id: "tbl_workout",
    appId: "app_gym",
    name: "Workout Table",
    color: "#16A34A",
    createdAt: Date.now(),
    columns: [
      { id: "c1", name: "Exercise", type: "text" },
      { id: "c2", name: "Weight", type: "number" },
      { id: "c3", name: "Reps", type: "number" },
    ],
    rows: [
      { id: "r1", c1: "Bench Press", c2: 80, c3: 8 },
      { id: "r2", c1: "Incline DB", c2: 30, c3: 10 },
      { id: "r3", c1: "Cable Fly", c2: 15, c3: 12 },
    ],
  },
  {
    id: "tbl_cal",
    appId: "app_gym",
    name: "Calendar Table",
    color: "#DC2626",
    createdAt: Date.now(),
    columns: [
      { id: "c4", name: "Date", type: "datetime" },
      { id: "c5", name: "Split", type: "text" },
    ],
    rows: [{ id: "r4", c4: "2026-12-08", c5: "Push Day" }],
  },
  {
    id: "tbl_reps",
    appId: "app_gym",
    name: "Reps Table",
    color: "#DB2777",
    createdAt: Date.now(),
    columns: [
      { id: "c6", name: "Set", type: "number" },
      { id: "c7", name: "Done", type: "boolean" },
    ],
    rows: [{ id: "r5", c6: 1, c7: true }],
  },
  {
    id: "tbl_main",
    appId: "app_gym",
    name: "Main Table",
    color: "#2563EB",
    createdAt: Date.now(),
    columns: [
      { id: "c8", name: "Metric", type: "text" },
      { id: "c9", name: "Value", type: "number" },
    ],
    rows: [{ id: "r6", c8: "Bodyweight", c9: 72 }],
  },
];

export const useTableStore = create<TableStore>((set) => ({
  apps: INITIAL_APPS,
  tables: INITIAL_TABLES,

  createApp: (name, accent = "#16A34A") =>
    set((s) => ({
      apps: [...s.apps, { id: `app_${uid()}`, name: name.trim(), accent }],
    })),

  createTable: (appId, name, color, columns) =>
    set((s) => ({
      tables: [
        ...s.tables,
        {
          id: `tbl_${uid()}`,
          appId,
          name: name.trim(),
          color,
          columns: columns.map((c) => ({ ...c, id: `col_${uid()}` })),
          rows: [],
          createdAt: Date.now(),
        },
      ],
    })),

  deleteTable: (tableId) =>
    set((s) => ({ tables: s.tables.filter((t) => t.id !== tableId) })),

  addRow: (tableId, values) =>
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? { ...t, rows: [...t.rows, { id: `row_${uid()}`, ...values }] }
          : t
      ),
    })),

  updateCell: (tableId, rowId, colId, value) =>
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              rows: t.rows.map((r) =>
                r.id === rowId ? { ...r, [colId]: value } : r
              ),
            }
          : t
      ),
    })),

  deleteRow: (tableId, rowId) =>
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? { ...t, rows: t.rows.filter((r) => r.id !== rowId) }
          : t
      ),
    })),
}));