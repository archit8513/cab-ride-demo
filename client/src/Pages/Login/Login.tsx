import { AccountCircle, Visibility, VisibilityOff } from "@mui/icons-material";
import { Button, TextField, Typography } from "@mui/material";
import s from "./Login.module.scss";
import { LoginDto, LoginResponse } from "../../types/Auth";
import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { ROUTES } from "../../constant/routes";
import { Roles } from "../../constant/general";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../Redux/userSlice";
import { RootState } from "../../Redux/store";
import { ToasterNotify } from "../../components/Toster";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import * as yup from "yup";
import { Formik, FormikHelpers, FormikValues, validateYupSchema } from "formik";
export const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn, role } = useSelector((state: RootState) => state.user);

  const [passwordVisibility, setPasswordVisibility] = useState(false);

  const loginValidationSchema = yup.object({
    email: yup
      .string()
      .email("Invalid email format")
      .required("Email is required"),
    password: yup
      .string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
  });

  const handleSubmit = async (values: LoginDto) => {
    const resData = await apiService<ApiResponse<LoginResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/auth/login`,
      method: "POST",
      payload: values,
      dispatch,
    });
    if (resData && resData.success && resData.data) {
      ToasterNotify({
        success: [resData.message],
      });
      dispatch(
        setUser({
          email: resData.data.email,
          role: resData.data.role,
        })
      );
      navigate(resData.data.role === Roles.User ? ROUTES.CAB : ROUTES.REQUESTS);
    } else {
      ToasterNotify({
        errors: [resData?.error],
      });
    }
  };

  if (isLoggedIn)
    return <Navigate to={role === Roles.User ? ROUTES.CAB : ROUTES.REQUESTS} />;

  return (
    <div className={s.container}>
      <div className={s.imageSection}></div>
      <Formik
        initialValues={{
          email: "",
          password: "",
        }}
        onSubmit={handleSubmit}
        validationSchema={loginValidationSchema}
      >
        {({
          errors,
          values,
          isSubmitting,
          handleChange,
          handleSubmit,
          touched,
        }) => (
          <form onSubmit={handleSubmit} className={s.formSection}>
            <div className={s.formDiv}>
              <Typography variant="h3" component={"span"}>
                Login
              </Typography>
              <TextField
                className={s.input}
                variant="outlined"
                placeholder="Email"
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                autoComplete="off"
                slotProps={{
                  input: {
                    endAdornment: (
                      <div>
                        <AccountCircle className={s.adornmentIcon} />
                      </div>
                    ),
                  },
                }}
                error={touched.email && !!errors.email}
                helperText={touched.email && errors.email}
              />

              <TextField
                className={s.input}
                variant="outlined"
                placeholder="Password"
                type={passwordVisibility ? "Text" : "Password"}
                value={values.password}
                name="password"
                onChange={handleChange}
                autoComplete="off"
                slotProps={{
                  input: {
                    endAdornment: (
                      <div
                        onClick={() => setPasswordVisibility((prev) => !prev)}
                      >
                        {passwordVisibility ? (
                          <Visibility className={s.adornmentIcon} />
                        ) : (
                          <VisibilityOff className={s.adornmentIcon} />
                        )}
                      </div>
                    ),
                  },
                }}
                error={touched.password && !!errors.password}
                helperText={touched.password && errors.password}
              />
              <div className={s.buttonWrapper}>
                <Button
                  className={s.primaryButton}
                  type="submit"
                  disabled={isSubmitting}
                >
                  Login
                </Button>
              </div>
              <Link to={ROUTES.REGISTER} className={s.createNewAccount}>
                Create new account.
              </Link>
            </div>
          </form>
        )}
      </Formik>
    </div>
  );
};
