import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "@/context/ToastContext";
import { CommandRegistryProvider } from "@/context/CommandRegistryContext";
import { ToastContainer } from "@/components/common/ToastContainer";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { OfflineBanner } from "@/components/common/OfflineBanner";
import { InstallPromptBanner } from "@/components/common/InstallPromptBanner";
import { UpdatePromptBanner } from "@/components/common/UpdatePromptBanner";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { PlaygroundPage } from "@/pages/PlaygroundPage";
import { AppHeader } from "@/components/layout/AppHeader";

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <OfflineBanner />
        {/* Viewport-height shell: routes scroll inside the flexible area, so the
            in-flow install banner below never overlaps page controls. */}
        <BrowserRouter>
          <CommandRegistryProvider>
            <div className="flex h-dvh flex-col">
              <AppHeader />
              <div className="min-h-0 flex-1 overflow-y-auto">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/playground/:playgroundId" element={<PlaygroundPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
              <UpdatePromptBanner />
              <InstallPromptBanner />
            </div>
          </CommandRegistryProvider>
        </BrowserRouter>
        <ToastContainer />
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
