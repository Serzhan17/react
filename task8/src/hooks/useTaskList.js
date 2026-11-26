import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks } from "../features/tasks/tasksThunks.js";
import { listKey } from "../features/tasks/listKey.js";
import { selectListEntry, selectListView } from "../features/tasks/tasksSelectors.js";
import { selectIsOnline } from "../features/connection/connectionSelectors.js";

// Connects a list query to the store. The thunk's `condition` prevents duplicate / needless requests.
export function useTaskList(query) {
  const dispatch = useDispatch();
  const key = listKey(query);
  const entry = useSelector((state) => selectListEntry(state, key));
  const view = useSelector((state) => selectListView(state, key));
  const online = useSelector(selectIsOnline);

  // keep the last rows on screen (dimmed) while another page / filter is loading
  const lastView = useRef(null);
  useEffect(() => {
    if (view) lastView.current = view;
  }, [view]);

  // (Re)load when the query changes, or when the entry became stale (after a mutation / reset).
  const stale = !entry || !entry.fetchedAt;
  useEffect(() => {
    dispatch(fetchTasks({ query }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, key, stale]);

  // connection came back while the list showed cached data -> refresh it
  const wasOnline = useRef(online);
  useEffect(() => {
    if (online && !wasOnline.current && view && view.fromCache) {
      dispatch(fetchTasks({ query, force: true }));
    }
    wasOnline.current = online;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const error = entry && entry.status === "failed" && !view ? entry.error : null;
  const loading = view ? entry.status === "loading" : !error;

  return {
    data: view || lastView.current,
    loading,
    error,
    reload: () => dispatch(fetchTasks({ query, force: true })),
  };
}
