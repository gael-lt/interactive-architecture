import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/reset.css";
import "./styles/main.css";
import "./styles/crt.css";
import App from "./App.tsx";
import { applyTheme, readStoredTheme } from "./components/theme.ts";

applyTheme(readStoredTheme());

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element not found");
}

createRoot(rootElement).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
