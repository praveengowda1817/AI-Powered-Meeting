import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import ArchivePage from "./pages/ArchivePage";
import SettingsPage from "./pages/SettingsPage";

const App = () => (
  <Routes>
    <Route
      path="/"
      element={
        <Layout>
          <DashboardPage />
        </Layout>
      }
    />
    <Route
      path="/archive"
      element={
        <Layout>
          <ArchivePage />
        </Layout>
      }
    />
    <Route
      path="/settings"
      element={
        <Layout>
          <SettingsPage />
        </Layout>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
