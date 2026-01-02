export interface Item {
  id: string;
  name: string;
  category: string;
  expiryDate: string; // ISO date string YYYY-MM-DD
  image: string; // Base64 string
  addedDate: number; // Timestamp
}

export interface AnalysisResult {
  name: string;
  category: string;
}

export enum AppRoute {
  HOME = '/',
  ADD = '/add',
  CATEGORIES = '/categories'
}

export const DEFAULT_CATEGORIES = [
  "食品",
  "药品",
  "化妆品",
  "电子产品",
  "证件文档",
  "其他"
];