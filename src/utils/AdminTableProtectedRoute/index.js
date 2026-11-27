import Cookies from "js-cookie";
import { Navigate, useLocation } from "react-router-dom";
const AdminTableProtectedRoute = ({ children }) => {
  const location = useLocation();
  const jwtToken = Cookies.get("loginWebToken");
  return jwtToken !== undefined ? children : <Navigate replace to="/admin-auth" state={{ from: location.pathname }} />;
};
export default AdminTableProtectedRoute;
