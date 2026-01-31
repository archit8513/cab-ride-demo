import { Feature } from "ol";
import { Coordinate } from "ol/coordinate";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import cabIcon from "../../Images/Cab.png";
import { LocationPermissionModal } from "../../components/LocationPermissionModal";
import { OLMap } from "../../components/OLMap";
import {
  CabRequestDetailResponse,
  MarkerFeature,
  RoutePoints,
  RouteType,
} from "../../types/Cab";
import { getCabMarker, getPointMarker } from "../../util/cab";
import s from "./Driver.module.scss";

import { Color } from "ol/color";
import { ColorLike } from "ol/colorlike";
import Polyline from "ol/format/Polyline";
import Fill from "ol/style/Fill";
import Stroke from "ol/style/Stroke";
import Style from "ol/style/Style";
import Text from "ol/style/Text";
import { useLocation, useNavigate } from "react-router-dom";
import userIcon from "../../Images/marker.png";
import { ToasterNotify } from "../../components/Toster";
// import { API_URL } from "../../constant/general";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { ROUTES } from "../../constant/routes";
import socket from "../../util/socket";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";

export const Driver = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { cabId } = useSelector((state: RootState) => state.user);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [routeType, setRouteType] = useState<string>(RouteType.Car);

  const [routeFeatures, setRouteFeatures] = useState<Feature[]>([]);
  const [markerFeatures, setMarkerFeature] = useState<MarkerFeature>({
    source: undefined,
    destination: undefined,
    searchLocation: undefined,
  });

  const [userLocation, setUserLocation] = useState<Coordinate>();
  const [mapCenter, setMapCenter] = useState<Coordinate>();
  const [routePoints, setRoutePoints] = useState<RoutePoints>({
    source: undefined,
    destination: undefined,
  });
  const [locationPermissionModal, setLocationPermissionModal] =
    useState<boolean>(true);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;

          const marker = getCabMarker([longitude, latitude], cabIcon, "You");
          setUserLocation([longitude, latitude]);
          setRoutePoints((prev) => ({
            ...prev,
            source: [longitude, latitude],
          }));
          //   setFormData({ ...formData, source: "Your Location" })

          setMarkerFeature((prev) => ({
            ...prev,
            source: marker,
          }));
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

  const getDistanceTime = (distance: number, time: number) => {
    let displayDistance = "";
    let displayTime = "";
    if (distance < 1000) displayDistance = `${distance.toFixed(0)} m`;
    else displayDistance = `${(distance / 1000).toFixed(2)} Km`;

    if (time < 60) displayTime = `${time.toFixed(0)} sec`;
    else if (time < 3600) displayTime = `${(time / 60).toFixed(2)} Min`;
    else displayTime = `${(time / 3600).toFixed(2)} h`;

    return `${displayDistance} ${displayTime}`;
  };

  const createRoute = async (
    start: Coordinate,
    end: Coordinate,
    color: Color | ColorLike
  ) => {
    let point1 = start.join(",");
    let point2 = end.join(",");

    const res = await fetch(
      `https://routing.openstreetmap.de/${routeType}/route/v1/driving/${point1};${point2}?alternatives=true&steps=true`
    );
    const resData = await res.json();

    if (resData.code === "Ok") {
      const routeFeatures = resData.routes
        .sort((a: any, b: any) => b.distance - a.distance)
        .map((item: any, index: number) => {
          var route = new Polyline({
            factor: 1e5,
          }).readGeometry(item.geometry);
          const lineFeature = new Feature(route);

          lineFeature.setStyle(
            new Style({
              stroke: new Stroke({
                color: index === resData.routes.length - 1 ? color : "#A7A2FF",
                width: 7,
              }),

              text: new Text({
                fill: new Fill({
                  color: "#ff532e",
                }),
                backgroundFill: new Fill({
                  color: "white",
                }),
                font: "14px Arial",
                textAlign: "center",
                text: getDistanceTime(item.distance, item.duration),
                padding: [5, 10, 5, 10],
              }),
            })
          );

          return lineFeature;
        });

      setRouteFeatures(routeFeatures);
    } else {
      ToasterNotify({
        errors: [resData.message],
      });
    }
  };

  useEffect(() => {
    if (routePoints.source && routePoints.destination) {
      createRoute(routePoints.source, routePoints.destination, "#2618FF");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePoints, routeType]);
  useEffect(() => {
    const handleRideStart = (data: any) => {};

    const sendLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const cabLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          socket.emit("sendCabLocation", {
            requestId: location.state.requestId,
            cabId: cabId,
            location: cabLocation,
          });
        });
      } else {
        getUserLocation();
      }
    };

    let intervalId = setInterval(() => {
      sendLocation();
    }, 2000);
    const handleReachedLocation = () => {
      clearInterval(intervalId);
    };
    const handleCancelRide = () => {
      clearInterval(intervalId);
      ToasterNotify({
        errors: ["Ride canceled"],
      });
      setMarkerFeature((prev) => ({
        ...prev,
        destination: undefined,
      }));
      setRouteFeatures([]);
      setRoutePoints((prev) => ({
        ...prev,
        destination: undefined,
      }));
      navigate(ROUTES.REQUESTS);
    };

    socket.on("rideStart", handleRideStart);
    socket.on("driverReachedLocation", handleReachedLocation);
    socket.on("cancelRide", handleCancelRide);
    return () => {
      clearInterval(intervalId);
      socket.off("rideStart", handleRideStart);
      socket.off("cancelRide", handleCancelRide);
    };
  }, []);

  const fetchCabDetails = async (requestId: string) => {
    const resData = await apiService<ApiResponse<CabRequestDetailResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/requests/${requestId}`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.success && resData.data) {
      const marker = getPointMarker(
        resData.data.pickUpPoint,
        userIcon,
        resData.data.pickUpLocation
      );

      setMarkerFeature((prev) => ({
        ...prev,
        destination: marker,
      }));
      setRoutePoints((prev) => ({
        ...prev,
        destination: resData.data?.pickUpPoint,
      }));
    } else {
      ToasterNotify({
        errors: [resData?.error],
      });
    }
  };

  useEffect(() => {
    if (location.state.requestId) {
      fetchCabDetails(location.state.requestId);
    }
  }, [location]);

  return (
    <div>
      <OLMap
        features={features}
        markerFeatures={markerFeatures}
        setMarkerFeature={setMarkerFeature}
        routeFeatures={routeFeatures}
        setRouteFeatures={setRouteFeatures}
        className={s.mapContainer}
        center={mapCenter}
        userLocation={userLocation}
        handleSelectDestination={() => {}}
        setAskLocationModalOpen={setLocationPermissionModal}
      />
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
    </div>
  );
};
