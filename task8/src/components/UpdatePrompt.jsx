import { useState } from "react";
import { useSelector } from "react-redux";
import { selectUpdateAvailable } from "../features/pwa/pwaSlice.js";
import { applyUpdate } from "../services/pwa.js";

// "A new version is available" toast with an Update button (flag comes from the Redux "pwa" slice).
export default function UpdatePrompt() {
  const available = useSelector(selectUpdateAvailable);
  const [dismissed, setDismissed] = useState(false); // temporary UI state stays local

  if (!available || dismissed) return null;
  return (
    <div className="toast" role="alert">
      <span>A new version is available.</span>
      <button className="primary" onClick={applyUpdate}>Update</button>
      <button onClick={() => setDismissed(true)}>Later</button>
    </div>
  );
}
