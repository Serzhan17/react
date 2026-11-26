import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllTasks } from "../features/dashboard/dashboardThunks.js";
import {
  selectDashboardEntry,
  selectDashboardStats,
  selectDashboardAssignees,
} from "../features/dashboard/dashboardSelectors.js";
import { selectIsOnline } from "../features/connection/connectionSelectors.js";

export function useDashboard(assignee) {
  const dispatch = useDispatch();
  const entry = useSelector(selectDashboardEntry);
  const stats = useSelector((state) => selectDashboardStats(state, assignee));
  const assignees = useSelector(selectDashboardAssignees);
  const online = useSelector(selectIsOnline);

  const stale = !entry.fetchedAt;
  useEffect(() => {
    dispatch(fetchAllTasks());
  }, [dispatch, stale]);

  const wasOnline = useRef(online);
  useEffect(() => {
    if (online && !wasOnline.current && entry.fromCache) dispatch(fetchAllTasks({ force: true }));
    wasOnline.current = online;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const hasData = entry.ids !== null;
  const error = entry.status === "failed" && !hasData ? entry.error : null;
  return {
    stats,
    assignees,
    fromCache: entry.fromCache,
    loading: !hasData && !error,
    updating: hasData && entry.status === "loading",
    error,
    reload: () => dispatch(fetchAllTasks({ force: true })),
  };
}
