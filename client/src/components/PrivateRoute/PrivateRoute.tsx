import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { RootState } from "../../Redux/store";
import { Roles } from "../../constant/general";
import { ROUTES } from "../../constant/routes";

interface PrivateRouteWrapperProps {
  authRole: string[];
}

export const PrivateRouteWrapper = ({ authRole }: PrivateRouteWrapperProps) => {
  const { isLoggedIn, role } = useSelector((state: RootState) => state.user);

  const isRoleCorrect = role && authRole.includes(role);
  return !isLoggedIn ? (
    <Navigate to={ROUTES.LOGIN} />
  ) : isRoleCorrect ? (
    <Outlet />
  ) : (
    <Navigate to={role === Roles.User ? ROUTES.CAB : ROUTES.REQUESTS} />
  );
};
