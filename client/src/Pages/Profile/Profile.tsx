import s from "./Profile.module.scss";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Coordinate } from "ol/coordinate";
import { createPortal } from "react-dom";
import { TextField, Button, Typography, IconButton } from "@mui/material";
import { CloudUpload, Delete } from "@mui/icons-material";
import apiService from "../../service/apiService";
import { LocationPermissionModal } from "../../components/LocationPermissionModal";
import { CabDetailResponse } from "../../types/Cab";
import { ApiResponse } from "../../types/Api";
import { ToasterNotify } from "../../components/Toster";
import { setDriverCabId } from "../../Redux/userSlice";
import { RootState } from "../../Redux/store";
export const Profile = () => {
  const dispatch = useDispatch();
  const { cabId } = useSelector((state: RootState) => state.user);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    cabPhoto: null as File | null,
  });
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [locationPermissionModal, setLocationPermissionModal] = useState(true);
  const [userLocation, setUserLocation] = useState<Coordinate>();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFormData({ ...formData, cabPhoto: e.target.files[0] });
    }
  };

  const handleSubmit = async () => {
    const payload = new FormData();
    payload.append("firstName", formData.firstName);
    payload.append("lastName", formData.lastName);
    payload.append("cabPhoto", formData.cabPhoto!!);
    payload.append("lng", (userLocation?.[0] ?? 0).toString());
    payload.append("lat", (userLocation?.[1] ?? 0).toString());

    const resData = await apiService<ApiResponse<CabDetailResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/cabs/profile/${
        isEdit ? cabId : ""
      }`,
      method: isEdit ? "PUT" : "POST",
      payload: payload,
      isFormData: true,
      dispatch,
    });
    if (resData && resData.success && resData.data) {
      ToasterNotify({
        success: [resData.message],
      });
      setFormData({
        firstName: resData.data.driverName.split(" ")[0] ?? "",
        lastName: resData.data.driverName.split(" ")[1] ?? "",
        cabPhoto: null,
      });
      setFileUrl(resData.data.cabPhoto);
      setIsEdit(true);
      dispatch(setDriverCabId(resData.data._id));
    } else {
      ToasterNotify({
        errors: [resData?.error],
      });
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([longitude, latitude]);
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationPermissionModal(true);
          }
        },
        {
          enableHighAccuracy: true,
        }
      );
    }
  };

  const getProfileDetails = async () => {
    const resData = await apiService<ApiResponse<CabDetailResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/cabs/mycab`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.success && resData.data) {
      setFormData({
        firstName: resData.data.driverName.split(" ")[0] ?? "",
        lastName: resData.data.driverName.split(" ")[1] ?? "",
        cabPhoto: null,
      });
      setFileUrl(resData.data.cabPhoto);
      setIsEdit(true);
      dispatch(setDriverCabId(resData.data._id));
      return;
    }
  };

  useEffect(() => {
    getProfileDetails();
  }, []);

  return (
    <>
      <div className={s.formSection}>
        <div className={s.formDiv}>
          <Typography variant="h3" component={"span"}>
            Profile
          </Typography>
          <TextField
            label="First Name"
            name="firstName"
            variant="outlined"
            className={s.input}
            value={formData.firstName}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Last Name"
            variant="outlined"
            name="lastName"
            className={s.input}
            value={formData.lastName}
            onChange={handleChange}
            fullWidth
          />
          {fileUrl ? (
            <div className={s.filePreview}>
              <img src={fileUrl} alt="Uploaded" width="200px" />
              <IconButton
                className={s.secondaryButton}
                onClick={() => {
                  setFormData({ ...formData, cabPhoto: null });
                  setFileUrl(null);
                }}
              >
                <Delete />
              </IconButton>
            </div>
          ) : formData.cabPhoto ? (
            <div className={s.filePreview}>
              <p className={s.fileName}>{formData.cabPhoto.name}</p>
              <IconButton
                className={s.secondaryButton}
                onClick={() => setFormData({ ...formData, cabPhoto: null })}
              >
                <Delete />
              </IconButton>
            </div>
          ) : (
            <>
              <input
                accept="image/*"
                type="file"
                id="cab-photo"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <label htmlFor="cab-photo">
                <Button
                  variant="contained"
                  component="span"
                  startIcon={<CloudUpload />}
                  fullWidth
                  //   className={s.uploadBtn}
                  className={s.primaryButton}
                >
                  Upload Cab Photo
                </Button>
              </label>
            </>
          )}
          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={handleSubmit}
            className={s.primaryButton}
          >
            {isEdit ? "Update" : "Save"}
          </Button>
        </div>
      </div>
      {createPortal(
        <LocationPermissionModal
          open={locationPermissionModal}
          onClose={() => {
            setLocationPermissionModal(false);
          }}
          onClickOk={() => {
            getUserLocation();
            setLocationPermissionModal(false);
          }}
          onClickCancel={() => setLocationPermissionModal(false)}
        />,
        document.body
      )}
    </>
  );
};
