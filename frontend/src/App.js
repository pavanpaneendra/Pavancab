import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DriverRegister from "./pages/DriverRegister";
import Dashboard from "./pages/Dashboard";
import DriverDashboard from "./pages/DriverDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/driver/register" element={<DriverRegister />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute allow={["user"]}>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/driver/dashboard"
            element={
              <PrivateRoute allow={["driver"]}>
                <DriverDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
