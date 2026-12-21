import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import RequirePermission from "./components/RequirePermission";
import AdminLayout from "./layouts/AdminLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import Categories from "./pages/Categories";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Customers from "./pages/Customers";
import Inventory from "./pages/Inventory";
import ImportProducts from "./pages/ImportProducts";
import Admins from "./pages/Admins";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route element={<RequirePermission permission="dashboard:read" />}>
            <Route path="/" element={<Dashboard />} />
          </Route>
          <Route element={<RequirePermission permission="products:read" />}>
            <Route path="/products" element={<Products />} />
            <Route path="/inventory" element={<Inventory />} />
          </Route>
          <Route element={<RequirePermission permission="products:write" />}>
            <Route path="/products/new" element={<AddProduct />} />
            <Route path="/products/:id/edit" element={<EditProduct />} />
          </Route>
          <Route element={<RequirePermission permission="products:import" />}>
            <Route path="/products/import" element={<ImportProducts />} />
          </Route>
          <Route element={<RequirePermission permission="categories:read" />}>
            <Route path="/categories" element={<Categories />} />
          </Route>
          <Route element={<RequirePermission permission="orders:read" />}>
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Route>
          <Route element={<RequirePermission permission="customers:read" />}>
            <Route path="/customers" element={<Customers />} />
          </Route>
          <Route element={<RequirePermission permission="admins:manage" />}>
            <Route path="/admins" element={<Admins />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
