import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./components/home";
import { InventoryProvider } from "./contexts/InventoryContext";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <InventoryProvider>
      <Suspense fallback={<p>Loading...</p>}>
        <>
          <Routes>
            <Route path="/" element={<Home />} />
          </Routes>
          <Toaster position="top-right" />
        </>
      </Suspense>
    </InventoryProvider>
  );
}

export default App;
