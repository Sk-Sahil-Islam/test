import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import Homepage from "./pages/Homepage"
import ClientDashboard from "./pages/ClientDashboard"
import GaugeResult from "./pages/GaugeResult"
import ErrorBoundary from "./components/ErrorBoundary"
import AddClientPage from "./pages/AddClientPage"

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route
            path="/dashboard"
            element={
              <Layout>
                <ClientDashboard />
              </Layout>
            }
          />
          <Route
            path="/add-client"
            element={
              <Layout>
                <AddClientPage />
              </Layout>
            }
          />
          <Route
            path="/evaluation/:clientId"
            element={
              <Layout>
                <GaugeResult />
              </Layout>
            }
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  )
}

export default App
