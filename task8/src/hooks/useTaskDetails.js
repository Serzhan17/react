import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTaskById } from "../features/taskDetails/taskDetailsThunks.js";
import { selectDetailsEntry, selectTaskDetails } from "../features/taskDetails/taskDetailsSelectors.js";
import { selectIsOnline } from "../features/connection/connectionSelectors.js";

// Connects the :id of the URL to the store. `enabled: false` is used by the "new task" form.
export function useTaskDetails(id, { enabled = true } = {}) {
  const dispatch = useDispatch();
  const entry = useSelector((state) => selectDetailsEntry(state, id));
  const task = useSelector((state) => selectTaskDetails(state, Number(id)));
  const online = useSelector(selectIsOnline);

  // "ready" = details were loaded at least once and the task is in the store
  const ready = Boolean(entry && entry.fetchedAt > 0 && task);

  useEffect(() => {
    if (enabled) dispatch(fetchTaskById({ id }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, enabled, String(id), ready]);

  const fromCache = Boolean(entry && entry.fromCache);
  const wasOnline = useRef(online);
  useEffect(() => {
    if (enabled && online && !wasOnline.current && fromCache) {
      dispatch(fetchTaskById({ id, force: true }));
    }
    wasOnline.current = online;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const failed = Boolean(entry && entry.status === "failed" && !ready);
  return {
    task: ready ? task : null,
    loading: enabled && !ready && !failed,
    error: failed ? entry.error : null,
    fromCache,
    reload: () => dispatch(fetchTaskById({ id, force: true })),
  };
}
