import { Button } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import imageSrc from "../../Images/Cab.png";
import { ROUTES } from "../../constant/routes";
import s from "./Requests.module.scss";
import { CabRequest } from "../../types/Driver";
import socket from "../../util/socket";
import { useDispatch, useSelector } from "react-redux";
import { setDriverCabId } from "../../Redux/userSlice";
import { RootState } from "../../Redux/store";
import { ToasterNotify } from "../../components/Toster";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import { CabDetailResponse } from "../../types/Cab";

export const Requests = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cabId } = useSelector((state: RootState) => state.user);
  const [cabRequests, setCabRequests] = useState<CabRequest[]>([]);

  const fetchRequests = async () => {
    const resData = await apiService<ApiResponse<CabRequest[]>>({
      endPoint: `${process.env.REACT_APP_API_URL}/requests`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.data && resData.success)
      setCabRequests(resData.data);
  };

  const fetchCabDetails = async () => {
    const resData = await apiService<ApiResponse<CabDetailResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/cabs/mycab`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.success && resData.data) {
      dispatch(setDriverCabId(resData.data._id));
      return;
    }
    ToasterNotify({
      errors: [resData?.error],
    });
  };

  useEffect(() => {
    fetchRequests();
    fetchCabDetails();
  }, []);

  const acceptRequest = async (cabRequest: CabRequest) => {
    navigate(ROUTES.DRIVER, {
      state: {
        requestId: cabRequest._id,
      },
    });

    const payload = {
      ...cabRequest,
      cabId: cabId,
    };

    await apiService({
      endPoint: `${process.env.REACT_APP_API_URL}/requests/${cabRequest._id}`,
      method: "PUT",
      payload,
      dispatch,
    });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        socket.emit("startPickUP", {
          ...cabRequest,
          cabId: cabId,
          requestId: cabRequest._id,
          lat: latitude,
          lng: longitude,
        });
      });
    }
  };

  return (
    <div className={s.container}>
      {cabRequests.length > 0 ? (
        cabRequests?.map((item) => (
          <div className={s.requestCard} key={item._id}>
            <img src={imageSrc} />
            <span>Pick Up : {item.pickUpLocation}</span>
            <span>Drop Off : {item.dropOffLocation}</span>
            <span>Total Distance : 1 km (KM)</span>

            <Button
              className={s.primaryButton}
              onClick={() => acceptRequest(item)}
            >
              Accept
            </Button>
          </div>
        ))
      ) : (
        <h3>No Requests. </h3>
      )}
    </div>
  );
};
