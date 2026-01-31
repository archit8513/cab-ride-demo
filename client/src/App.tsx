import { BrowserRouter, Route, Routes } from "react-router-dom";

import "./App.css";
import { Layout } from "./components/Layout";
import { ROUTES } from "./constant/routes";
import { ToastContainer } from "react-toastify";
import { CabService } from "./Pages/Cab";
import { Driver } from "./Pages/Driver";
import { Login } from "./Pages/Login";
import { Register } from "./Pages/Register";
import { Requests } from "./Pages/Requests";
import { PrivateRouteWrapper } from "./components/PrivateRoute";
import { Roles } from "./constant/general";
import { Profile } from "./Pages/Profile";
import { Analysis } from "./Pages/Analysis";
import { Feed } from "./Pages/Feed";
import { Loader } from "./components/Loader";
import { useSelector } from "react-redux";
import { RootState } from "./Redux/store";

function App() {
  const { isLoading } = useSelector((state: RootState) => state.loading);
  return (
    <>
      <ToastContainer />
      {isLoading && <Loader />}
      <BrowserRouter>
        <Routes>
          <Route path="" element={<Layout />}>
            <Route element={<PrivateRouteWrapper authRole={[Roles.User]} />}>
              <Route path={ROUTES.CAB} element={<CabService />} />
              <Route path={ROUTES.FEED} element={<Feed />} />
            </Route>
            <Route element={<PrivateRouteWrapper authRole={[Roles.Driver]} />}>
              <Route path={ROUTES.DRIVER} element={<Driver />} />
              <Route path={ROUTES.PROFILE} element={<Profile />} />
              <Route path={ROUTES.REQUESTS} element={<Requests />} />
            </Route>
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.ANALYSIS} element={<Analysis />} />
            <Route path={ROUTES.REGISTER} element={<Register />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
