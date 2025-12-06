import { PaginationQuery, PaginatedResult } from "./types";

export const normalizePagination = (query: PaginationQuery): { page: number; limit: number; offset: number } => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

export const buildPaginatedResult = <T>(items: T[], total: number, page: number, limit: number): PaginatedResult<T> => ({
  data: items,
  page,
  limit,
  total
});

