import "./styles.css";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { createAppRouter } from "./router";
import { mountOverPrerendered } from "./lib/mountOverPrerendered";
import { inject } from "@vercel/analytics";

const router = createAppRouter();

// Contador de visitas da Vercel (sem cookie). Só conta depois de ligado no painel da
// Vercel (Analytics → Enable); antes disso o script não existe e nada é enviado.
inject();

const rootElement = document.getElementById("root");

if (rootElement) {
  mountOverPrerendered(rootElement, router.options.context.queryClient, container => {
    createRoot(container).render(<RouterProvider router={router} />);
  });
}
