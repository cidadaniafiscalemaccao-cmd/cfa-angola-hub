import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const ProtectedRoute = ({
  children,
  allow = "admin",
}: {
  children: React.ReactNode;
  /** "editor" also lets admins in; "admin" is admin-only. */
  allow?: "admin" | "editor";
}) => {
  const { user, isAdmin, isEditor, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const authorized = allow === "admin" ? isAdmin : isEditor;
  if (!user || !authorized) {
    return <Navigate to="/gestao" replace />;
  }

  // Force password change on first login when a temporary password was issued.
  const mustChangePassword = Boolean(user.user_metadata?.must_change_password);
  if (mustChangePassword) {
    return <Navigate to="/gestao/redefinir-senha" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
