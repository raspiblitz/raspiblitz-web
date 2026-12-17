import App from "./App";
import AppContextProvider from "./context/app-context";
import RealtimeProvider from "./context/realtime-context";
import "./i18n/config";
import "./index.css";
import ErrorBoundary from "@/ErrorBoundary";
import "i18next";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-tooltip/dist/react-tooltip.css";
import { watchPasswordManagerOverlays } from "@/utils/password-manager-overlay";

declare module "i18next" {
  interface CustomTypeOptions {
    returnNull: false;
  }
}

// see https://vitejs.dev/guide/build#load-error-handling
window.addEventListener("vite:preloadError", (_event) => {
  window.location.reload();
});

// Password dialogs (Password C / unlock) are modals. KeePassXC's menu is
// appended outside them and would otherwise be marked inert.
watchPasswordManagerOverlays();

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);
root.render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <RealtimeProvider>
          <AppContextProvider>
            {/* For persistent toasts over all pages */}
            <ToastContainer stacked closeOnClick />
            <App />
          </AppContextProvider>
        </RealtimeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
