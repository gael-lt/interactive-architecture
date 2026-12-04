import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.tsx";
import { LandingPage } from "./landing/LandingPage.tsx";
import { patternRegistry } from "./patterns/registry.ts";

function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<Routes>
				<Route element={<Layout />}>
					<Route path="/" element={<LandingPage />} />
					{patternRegistry.map((pattern) => (
						<Route
							key={pattern.id}
							path={pattern.path}
							element={<pattern.scene />}
						/>
					))}
					<Route path="*" element={<Navigate to="/" replace />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
