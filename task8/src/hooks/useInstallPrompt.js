import { useSelector } from "react-redux";
import { selectCanInstall } from "../features/pwa/pwaSlice.js";
import { promptInstall } from "../services/pwa.js";

export function useInstallPrompt() {
  const canInstall = useSelector(selectCanInstall);

  // Already running as an installed app (standalone window / iOS home-screen app)?
  const standalone =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);

  return { canInstall, standalone, install: promptInstall };
}
