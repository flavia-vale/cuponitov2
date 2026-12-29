import "./styles.css";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { createAppRouter } from "./router";
import { mountOverPrerendered } from "./lib/mountOverPrerendered";

const router = createAppRouter();

const rootElement = document.getElementById("root");

if (rootElement) {
  mountOverPrerendered(rootElement, router.options.context.queryClient, container => {
    createRoot(container).render(<RouterProvider router={router} />);
  });
}
