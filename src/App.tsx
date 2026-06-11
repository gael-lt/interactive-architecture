import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import {Layout} from "./components/Layout";
import {CommandBusPage} from "./pages/CommandBusPage";
import {EventBusPage} from "./pages/EventBusPage";
import {QueryBusPage} from "./pages/QueryBusPage";
import {TransactionScriptPage} from "./pages/TransactionScriptPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/command-bus" element={<CommandBusPage />} />
          <Route path="/event-bus" element={<EventBusPage />} />
          <Route path="/query-bus" element={<QueryBusPage />} />
          <Route path="/transaction-script" element={<TransactionScriptPage />} />
          <Route path="/" element={<Navigate to="/command-bus" replace />} />
          <Route path="*" element={<Navigate to="/command-bus" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
