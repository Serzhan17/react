import { useSelector } from "react-redux";
import { selectIsOnline } from "../features/connection/connectionSelectors.js";

// Online / offline comes from the Redux "connection" slice (kept up to date by connectionMonitor).
export function useOnlineStatus() {
  return useSelector(selectIsOnline);
}
