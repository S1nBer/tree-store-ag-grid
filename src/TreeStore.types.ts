export interface TreeItem {
  id: string | number;
  parent: string | number | null;
  [key: string]: unknown;
}

export interface FormData {
  id: string | number;
  label: string;
  parent: string | number | null;
}
