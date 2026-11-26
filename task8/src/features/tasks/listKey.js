// A list request is identified by its normalized query. The key is used to store every
// page / filter combination separately, so a late answer can never overwrite another view.
export function normalizeQuery(query = {}) {
  return {
    q: query.q ?? "",
    status: query.status ?? "",
    priority: query.priority ?? "",
    assignee: query.assignee ?? "",
    sort: query.sort ?? "createdAt",
    order: query.order ?? "desc",
    page: Number(query.page) || 1,
    limit: query.limit ?? 6,
  };
}

export const listKey = (query) => JSON.stringify(normalizeQuery(query));
