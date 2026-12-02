import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "./App";
import { SesionProvider } from "./lib/sesion";
import "./index.css";

const cliente = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } } });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={cliente}>
      <SesionProvider>
        <App />
      </SesionProvider>
    </QueryClientProvider>
  </StrictMode>,
);
