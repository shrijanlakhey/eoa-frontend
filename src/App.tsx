import { Navigate, Route, Routes } from "react-router";
import "./App.css";
import { GuestOnly, RequireAuth, RequirePermission } from "./auth/guards";
import Login from "./views/auth/Login";
import Register from "./views/auth/Register";
import AppLayout from "./components/AppLayout";
import Dashboard from "./views/dashboard/Dashboard";
import EmployeeList from "./views/employees/EmployeeList";
import EmployeeDetails from "./views/employees/EmployeeDetails";
import DepartmentsPage from "./views/organization/DepartmentsPage";
import DesignationsPage from "./views/organization/DesignationsPage";
import EmploymentTypesPage from "./views/organization/EmploymentTypesPage";
import NotFound from "./components/NotFound";
import RolesPermissionsPage from "./views/access-management/RolesPermissionsPage";
import UserAccountsPage from "./views/access-management/UserAccountsPage";

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <Register />
          </GuestOnly>
        }
      />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={
            <RequirePermission permission="employees.read">
              <Dashboard />
            </RequirePermission>
          }
        />

        <Route
          path="/employees"
          element={
            <RequirePermission permission="employees.read">
              <EmployeeList />
            </RequirePermission>
          }
        />

        <Route
          path="/employees/:id"
          element={
            <RequirePermission permission="employees.read">
              <EmployeeDetails />
            </RequirePermission>
          }
        />

        <Route
          path="/departments"
          element={
            <RequirePermission permission="departments.read">
              <DepartmentsPage />
            </RequirePermission>
          }
        />

        <Route
          path="/designations"
          element={
            <RequirePermission permission="designations.read">
              <DesignationsPage />
            </RequirePermission>
          }
        />

        <Route
          path="/employment-types"
          element={
            <RequirePermission permission="employment-types.read">
              <EmploymentTypesPage />
            </RequirePermission>
          }
        />

        <Route
          path="/users"
          element={
            <RequirePermission permission="users.read">
              <UserAccountsPage />
            </RequirePermission>
          }
        />

        <Route
          path="/roles"
          element={
            <RequirePermission permission="roles.manage">
              <RolesPermissionsPage />
            </RequirePermission>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
