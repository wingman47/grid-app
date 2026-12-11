export type ColumnType = "text" | "number" | "boolean" | "datetime";

export type TableColumn = {
  id: string;
  name: string;
  type: ColumnType;
};

export type TableRow = {
  id: string;
  [columnId: string]: string | number | boolean | null;
};

export type UserTable = {
  id: string;
  appId: string;
  name: string;
  color: string;
  columns: TableColumn[];
  rows: TableRow[];
  createdAt: number;
};

export type MiniApp = {
  id: string;
  name: string;
  accent: string;
};