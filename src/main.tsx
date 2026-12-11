import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { isMockMode, setMockMode } from "./shared/mockServer";
import "./index.css";

// Lets reviewers test UI states from the URL, e.g. /?mock=error#dashboard
const mockParam = new URLSearchParams(window.location.search).get("mock");
if (isMockMode(mockParam)) {
  setMockMode(mockParam);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
