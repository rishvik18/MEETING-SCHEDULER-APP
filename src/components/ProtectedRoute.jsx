import { Navigate } from "react-router-dom";
import { getToken } from "../services/authStorage";

function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default ProtectedRoute;
