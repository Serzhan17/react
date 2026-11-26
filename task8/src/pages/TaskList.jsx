import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { resetData } from "../features/taskActions/taskActionsThunks.js";
import { selectActionPending } from "../features/taskActions/taskActionsSelectors.js";
import { useTaskList } from "../hooks/useTaskList.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import QueryError from "../components/QueryError.jsx";
import CachedDataNotice from "../components/CachedDataNotice.jsx";
import TaskCard from "../components/TaskCard.jsx";
import Pagination from "../components/Pagination.jsx";

const PAGE_SIZE = 6;

export default function TaskList() {
  useDocumentTitle("Tasks");
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const pending = useSelector(selectActionPending);

  // The URL is the single source of truth for search, filters, sorting and page.
  const query = {
    q: params.get("q") || "",
    status: params.get("status") || "",
    priority: params.get("priority") || "",
    assignee: params.get("assignee") || "",
    sort: params.get("sort") || "createdAt",
    order: params.get("order") || "desc",
    page: Number(params.get("page")) || 1,
    limit: PAGE_SIZE,
  };

  // Redux: the list for this query (cached per query key, loading / error / empty states, stale-request safe)
  const { data, loading, error, reload } = useTaskList(query);

  function setParam(key, value) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== "page") next.delete("page"); // any filter change goes back to page 1
        return next;
      },
      { replace: key === "q" }
    );
  }

  // ---- debounced search: typing updates the box at once, the URL (and the request) 400 ms later ----
  const [searchText, setSearchText] = useState(query.q);
  const debouncedSearch = useDebouncedValue(searchText, 400);
  const pushedSearch = useRef(query.q);

  useEffect(() => {
    if (debouncedSearch !== pushedSearch.current) {
      pushedSearch.current = debouncedSearch;
      setParam("q", debouncedSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // the URL changed from outside (Back / Forward, "Clear filters", a link) -> update the box
  useEffect(() => {
    if (query.q !== pushedSearch.current) {
      pushedSearch.current = query.q;
      setSearchText(query.q);
    }
  }, [query.q]);

  async function handleReset() {
    await dispatch(resetData());
    setParams({});
  }

  const hasFilters = query.q || query.status || query.priority || query.assignee;
  function renderResults() {
    if (error) return <QueryError error={error} onRetry={reload} />;
    if (!data) return <p className="placeholder" aria-busy="true">Loading tasks…</p>;
    if (data.items.length === 0) {
      return (
        <div className="state">
          <p className="placeholder">
            {hasFilters ? "No tasks match your search or filters." : "No tasks yet. Create the first one!"}
          </p>
          {hasFilters && <button onClick={() => setParams({})}>Clear filters</button>}
        </div>
      );
    }
    return (
      <>
        {data.fromCache && <CachedDataNotice onRefresh={reload} />}
        <p className="muted">
          {data.total} task{data.total === 1 ? "" : "s"} found {loading && <span>· updating…</span>}
        </p>
        <div className={"grid" + (loading ? " dim" : "")}>
          {data.items.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
        <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => setParam("page", p === 1 ? "" : String(p))} />
      </>
    );
  }

  // assignee options come from the API (all people), plus the selected value from the URL
  const options = new Set(data ? data.assignees : []);
  if (query.assignee) options.add(query.assignee);

  return (
    <section>
      <div className="page-head">
        <h1>Tasks</h1>
        <div className="actions">
          <button onClick={reload} disabled={loading}>↻ Reload</button>
          <Link to="/tasks/new" className="btn primary">+ New task</Link>
        </div>
      </div>

      <div className="filters panel">
        <input
          type="search"
          placeholder="Search by title, description or tag…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search"
        />
        <select value={query.status} onChange={(e) => setParam("status", e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select value={query.priority} onChange={(e) => setParam("priority", e.target.value)} aria-label="Priority">
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={query.assignee} onChange={(e) => setParam("assignee", e.target.value)} aria-label="Assignee">
          <option value="">All assignees</option>
          {[...options].sort().map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <select value={query.sort} onChange={(e) => setParam("sort", e.target.value === "createdAt" ? "" : e.target.value)} aria-label="Sort by">
          <option value="createdAt">Sort: created</option>
          <option value="title">Sort: title</option>
          <option value="dueDate">Sort: due date</option>
          <option value="priority">Sort: priority</option>
          <option value="estimateHours">Sort: estimate</option>
        </select>
        <select value={query.order} onChange={(e) => setParam("order", e.target.value === "desc" ? "" : e.target.value)} aria-label="Order">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {renderResults()}

      <button className="link" onClick={handleReset} disabled={pending !== null}>
        Reset demo data
      </button>
    </section>
  );
}
