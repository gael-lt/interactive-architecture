import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.tsx";
import { defaultPatternPath, patternRegistry } from "./patterns/registry.ts";

function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<Routes>
				<Route element={<Layout />}>
					{patternRegistry.map((pattern) => (
						<Route
							key={pattern.id}
							path={pattern.path}
							element={<pattern.scene />}
						/>
					))}
					<Route
						path="/"
						element={<Navigate to={defaultPatternPath} replace />}
					/>
					<Route
						path="*"
						element={<Navigate to={defaultPatternPath} replace />}
					/>
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
