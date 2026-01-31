import { AccountCircle, Visibility, VisibilityOff } from "@mui/icons-material";
import {
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import * as yup from "yup";
import { ToasterNotify } from "../../components/Toster";
import { ROUTES } from "../../constant/routes";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import { RegisterDto, RegisterResponse, Role } from "../../types/Auth";
import s from "./Register.module.scss";

export const Register = () => {
  const dispatch = useDispatch();
  const [passwordVisibility, setPasswordVisibility] = useState({
    password: false,
    cPassword: false,
  });

  const [roles, setRoles] = useState<Role[]>([]);

  const registerValidationSchema = yup.object({
    email: yup
      .string()
      .email("Invalid email format.")
      .required("Email is required."),
    password: yup
      .string()
      .min(6, "Password must be at least 6 characters.")
      .required("Password is required"),
    confirmPassword: yup
      .string()
      .min(6, "Confirm password must be at least 6 characters.")
      .required("Confirm password is required."),
    role: yup.string().required("Please select role."),
  });

  const handleSubmit = async (values: RegisterDto) => {
    const resData = await apiService<ApiResponse<RegisterResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/auth/register`,
      method: "POST",
      payload: values,
      dispatch,
    });

    if (resData && resData.success) {
      ToasterNotify({
        success: [resData.message],
      });
    } else {
      ToasterNotify({
        errors: [resData?.error],
      });
    }
  };

  const fetchRoles = async () => {
    const resData = await apiService<ApiResponse<Role[]>>({
      endPoint: `${process.env.REACT_APP_API_URL}/roles`,
      method: "GET",
      dispatch,
    });

    setRoles(resData?.data ? resData?.data : []);
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <div className={s.container}>
      <div className={s.imageSection}></div>
      <Formik
        initialValues={{
          email: "",
          password: "",
          confirmPassword: "",
          role: "",
        }}
        onSubmit={handleSubmit}
        validationSchema={registerValidationSchema}
      >
        {({ handleSubmit, values, handleChange, errors, touched }) => (
          <form className={s.formSection} onSubmit={handleSubmit}>
            <div className={s.formDiv}>
              <Typography variant="h3" component={"span"}>
                Register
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
                name="password"
                type={passwordVisibility.password ? "Text" : "Password"}
                value={values.password}
                onChange={handleChange}
                autoComplete="off"
                slotProps={{
                  input: {
                    endAdornment: (
                      <div
                        onClick={() =>
                          setPasswordVisibility((prev) => ({
                            ...prev,
                            password: !prev.password,
                          }))
                        }
                      >
                        {passwordVisibility.password ? (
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
              <TextField
                className={s.input}
                variant="outlined"
                placeholder="Confirm Password"
                name="confirmPassword"
                type={passwordVisibility.cPassword ? "Text" : "Password"}
                value={values.confirmPassword}
                onChange={handleChange}
                autoComplete="off"
                slotProps={{
                  input: {
                    endAdornment: (
                      <div
                        onClick={() =>
                          setPasswordVisibility((prev) => ({
                            ...prev,
                            cPassword: !prev.cPassword,
                          }))
                        }
                      >
                        {passwordVisibility.cPassword ? (
                          <Visibility className={s.adornmentIcon} />
                        ) : (
                          <VisibilityOff className={s.adornmentIcon} />
                        )}
                      </div>
                    ),
                  },
                }}
                error={touched.confirmPassword && !!errors.confirmPassword}
                helperText={touched.confirmPassword && errors.confirmPassword}
              />
              <FormControl fullWidth>
                <InputLabel id="demo-simple-select-label">
                  Select Role
                </InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={values.role}
                  name="role"
                  className={s.select}
                  label="Role"
                  onChange={handleChange}
                  error={touched.role && !!errors.role}
                >
                  {roles?.map((item) => (
                    <MenuItem value={item._id} key={item._id}>
                      {item.roleName}
                    </MenuItem>
                  ))}
                </Select>
                {touched.role && errors.role && (
                  <FormHelperText error={!!errors.role}>
                    {errors.role}
                  </FormHelperText>
                )}
              </FormControl>
              <div className={s.buttonWrapper}>
                <Button className={s.primaryButton} type="submit">
                  Register
                </Button>
              </div>
              <Link to={ROUTES.LOGIN} className={s.createNewAccount}>
                Already have an account.
              </Link>
            </div>
          </form>
        )}
      </Formik>
    </div>
  );
};
