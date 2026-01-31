import { DirectionsCar, Place, Search, TwoWheeler } from "@mui/icons-material";
import { Alert, Button, TextField } from "@mui/material";
import { Feature } from "ol";
import { Color } from "ol/color";
import { ColorLike } from "ol/colorlike";
import { Coordinate } from "ol/coordinate";
import Polyline from "ol/format/Polyline";
import Fill from "ol/style/Fill";
import Stroke from "ol/style/Stroke";
import Style from "ol/style/Style";
import Text from "ol/style/Text";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import io from "socket.io-client";
import cabIcon from "../../Images/Cab.png";
import userIcon from "../../Images/marker.png";
import { LocationPermissionModal } from "../../components/LocationPermissionModal";
import { OLMap } from "../../components/OLMap";
import { ToasterNotify } from "../../components/Toster";
// import { API_URL } from "../../constant/general";
import { useDispatch, useSelector } from "react-redux";
import { clearCabRide, setCabId, setCabRide } from "../../Redux/rideSlice";
import { RootState } from "../../Redux/store";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import {
  Cab,
  CabRequestDetailResponse,
  MarkerFeature,
  RoutePoints,
  RouteType,
  SearchLocationResponse,
} from "../../types/Cab";
import {
  getCabMarker,
  getPointMarker,
  isArrivedLocation,
} from "../../util/cab";
import s from "./CabService.module.scss";

const socket = io("http://localhost:8000");

export const CabService = () => {
  const { cabRequestId, cabId } = useSelector((state: RootState) => state.ride);
  const dispatch = useDispatch();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [routeType, setRouteType] = useState<string>(RouteType.Car);
  const [routeFeatures, setRouteFeatures] = useState<Feature[]>([]);
  const [markerFeatures, setMarkerFeature] = useState<MarkerFeature>({
    source: undefined,
    destination: undefined,
    searchLocation: undefined,
  });
  const [cabs, setCabs] = useState<Cab[]>([]);
  const [userLocation, setUserLocation] = useState<Coordinate>();
  const [mapCenter, setMapCenter] = useState<Coordinate>();
  const [routePoints, setRoutePoints] = useState<RoutePoints>({
    source: undefined,
    destination: undefined,
  });

  const [locationPermissionModal, setLocationPermissionModal] =
    useState<boolean>(true);

  const [formData, setFormData] = useState<{
    source: string;
    destination: string;
  }>({
    source: "",
    destination: "",
  });
  const [ride, setRide] = useState<boolean>(false);
  const [searchPlaces, setSearchPlaces] = useState<SearchLocationResponse[]>(
    []
  );
  // const [cabRequestId, setCabRequestId] = useState(undefined);
  useEffect(() => {
    fetchCabServiceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleGetCabData = (data: Cab) => {
      if (
        routePoints.source &&
        isArrivedLocation(routePoints.source, [data.lng, data.lat])
      ) {
        ToasterNotify({
          success: ["Cab Arrived."],
        });
        socket.emit("reachedLocation", {
          message: "Reached Location",
          requestId: cabRequestId,
          cabId: cabId,
        });
      }
      setCabs((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      );
    };

    const handleCabRideStart = (data: any) => {
      dispatch(setCabId(data.cabId));
      socket.emit("getCab", {
        requestId: data.requestId,
        cabId: data.cabId,
        details: {
          source: routePoints.source,
          destination: routePoints.destination,
        },
      });
      setRide(true);
      createRoute(
        userLocation ?? routePoints.source ?? [],
        [data.lng, data.lat],
        "black"
      );
    };

    socket.on("cabsData", handleGetCabData);
    socket.on("cabRideStart", handleCabRideStart);
    return () => {
      socket.off("cabsData", handleGetCabData);
      socket.off("cabRideStart", handleCabRideStart);
    };
  }, [routePoints, userLocation, cabRequestId]);

  useEffect(() => {
    const markers = cabs?.map((item) => {
      return getCabMarker([item.lng, item.lat], cabIcon, item.driverName);
    });

    setFeatures((prev) => [...markers]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cabs]);

  useEffect(() => {
    if (routePoints.source && routePoints.destination) {
      createRoute(routePoints.source, routePoints.destination, "#2618FF");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePoints, routeType]);

  const fetchCabServiceData = async () => {
    const resData = await apiService<ApiResponse<Cab[]>>({
      endPoint: `${process.env.REACT_APP_API_URL}/cabs`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.success && resData.data) {
      setCabs(resData.data);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;

          const marker = getPointMarker([longitude, latitude], userIcon, "You");
          setUserLocation([longitude, latitude]);
          setRoutePoints((prev) => ({
            ...prev,
            source: [longitude, latitude],
          }));
          setFormData({ ...formData, source: "Your Location" });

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

  const handleFindCab = async () => {
    const source = userLocation ?? routePoints.source;
    if (source) {
      // const nearestCab = cabs.sort(
      //   (a, b) =>
      //     Math.sqrt(
      //       Math.pow(source[0] - a.lng, 2) + Math.pow(source[1] - a.lat, 2)
      //     ) -
      //     Math.sqrt(
      //       Math.pow(source[0] - b.lng, 2) + Math.pow(source[1] - b.lat, 2)
      //     )
      // )[0]

      const payload = {
        cabId: undefined,
        pickUpPoint: routePoints.source,
        dropOffPoint: routePoints.destination,
        pickUpLocation: formData.source,
        dropOffLocation: formData.destination,
      };

      const resData = await apiService<ApiResponse<CabRequestDetailResponse>>({
        endPoint: `${process.env.REACT_APP_API_URL}/requests`,
        method: "POST",
        payload,
        dispatch,
      });

      if (resData && resData.success && resData.data) {
        dispatch(
          setCabRide({
            pickUpPoint: routePoints.source ?? [],
            dropOffPoint: routePoints.destination ?? [],
            pickUpLocation: formData.source,
            dropOffLocation: formData.destination,
            cabRequestId: resData.data._id,
          })
        );
      } else {
        ToasterNotify({
          errors: [resData?.error],
        });
      }
    }
  };

  const handleSelectDestination = async (
    destination: Coordinate,
    selectedPlace?: SearchLocationResponse
  ) => {
    let res;
    if (!selectedPlace) {
      res = await fetch(
        `https://nominatim.openstreetmap.org/reverse.php?lat=${destination[1]}&lon=${destination[0]}&format=jsonv2`
      );
    }

    const resData = selectedPlace ?? (await res?.json());
    if (resData.error) {
      ToasterNotify({
        errors: ["Unable to detect location."],
      });
      return;
    }

    const marker = getPointMarker(
      destination,
      userIcon,
      resData.name === ""
        ? markerFeatures.source
          ? "Destination"
          : "Pick Up"
        : resData.name
    );

    setMarkerFeature((prev) => ({
      ...prev,
      source: prev.source ?? marker,
      destination: prev.source ? marker : undefined,
    }));
    setFormData({
      ...formData,
      source: markerFeatures.source ? formData.source : resData.display_name,
      destination: markerFeatures.source ? resData.display_name : "",
    });
    setRoutePoints((prev) => ({
      source: prev.source ?? destination,
      destination: prev.source ? destination : undefined,
    }));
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

  const getLocationFromText = async (searchText: string) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search.php?q=${searchText}&format=jsonv2`
    );

    return await res.json();
  };

  const searchLocation = async (searchText: string) => {
    if (!searchText) return;
    const resData = await getLocationFromText(searchText);
    if (resData.length > 0) {
      const marker = getPointMarker(
        [resData[0].lon, resData[0].lat],
        userIcon,
        resData[0].name
      );
      setFormData((prev) => ({
        source: routePoints.source ? prev.source : resData[0].display_name,
        destination: routePoints.source ? resData[0].display_name : "",
      }));
      setRoutePoints((prev) => ({
        source: prev.source ?? [resData[0].lon, resData[0].lat],
        destination: prev.source ? [resData[0].lon, resData[0].lat] : undefined,
      }));
      setMarkerFeature((prev) => ({
        ...prev,
        source: prev.source ?? marker,
        destination: prev.source ? marker : undefined,
      }));
      setMapCenter([resData[0].lon, resData[0].lat]);
    } else {
      ToasterNotify({
        errors: ["Search Location not found"],
      });
    }
  };

  const handleClear = () => {
    setFormData((prev) => ({
      source: userLocation ? prev.source : "",
      destination: "",
    }));
    setRouteFeatures([]);
    setMarkerFeature((prev) => ({
      source: userLocation ? prev.source : undefined,
      searchLocation: undefined,
      destination: undefined,
    }));
    setRoutePoints((prev) => ({
      source: userLocation ? prev.source : undefined,
      destination: undefined,
    }));
    setSearchPlaces([]);
  };

  const handleCancelRide = async () => {
    const resData = await apiService<ApiResponse<boolean>>({
      endPoint: `${process.env.REACT_APP_API_URL}/requests/${cabRequestId}`,
      method: "DELETE",
      dispatch,
    });

    if (resData && resData.success) {
      handleClear();

      socket.emit("cancelCab", {
        message: "Cab Cancelled",
        requestId: cabRequestId,
        cabId: cabId,
      });
      ToasterNotify({
        success: ["Cab request canceled."],
      });
      setRide(false);
      dispatch(clearCabRide());
    } else
      ToasterNotify({
        errors: resData?.error,
      });
  };

  const handleSearchSuggestion = async (searchText: string) => {
    const suggestions = await getLocationFromText(searchText);
    setSearchPlaces(suggestions);
  };

  return (
    <div className={s.container}>
      <div className={s.formDiv}>
        <TextField
          className={s.input}
          variant="outlined"
          placeholder="Source"
          value={formData.source}
          onChange={(e) => {
            setFormData({ ...formData, source: e.target.value });
            handleSearchSuggestion(e.target.value);
          }}
          autoComplete="off"
          slotProps={{
            input: {
              endAdornment: (
                <div onClick={() => searchLocation(formData.source)}>
                  <Search className={s.searchIcon} />
                </div>
              ),
            },
          }}
        />

        <TextField
          className={s.input}
          variant="outlined"
          placeholder="Destination"
          value={formData.destination}
          onChange={(e) => {
            setFormData({ ...formData, destination: e.target.value });
            handleSearchSuggestion(e.target.value);
          }}
          autoComplete="off"
          slotProps={{
            input: {
              endAdornment: (
                <div onClick={() => searchLocation(formData.destination)}>
                  <Search className={s.searchIcon} />
                </div>
              ),
            },
          }}
        />
        {ride || !!cabRequestId ? (
          <Button className={s.primaryButton} onClick={handleCancelRide}>
            Cancel
          </Button>
        ) : (
          <>
            <div className={s.routeTypes}>
              <Button
                className={
                  routeType === RouteType.Car
                    ? s.primaryButton
                    : s.secondaryButton
                }
                onClick={() => setRouteType(RouteType.Car)}
              >
                <DirectionsCar />
              </Button>
              <Button
                className={
                  routeType === RouteType.Bike
                    ? s.primaryButton
                    : s.secondaryButton
                }
                onClick={() => setRouteType(RouteType.Bike)}
              >
                <TwoWheeler />
              </Button>
            </div>
            <div className={s.buttonWrapper}>
              <Button
                className={s.primaryButton}
                onClick={handleFindCab}
                disabled={!formData.destination || !!cabRequestId}
              >
                Find Cab
              </Button>
              <Button className={s.secondaryButton} onClick={handleClear}>
                Clear
              </Button>
            </div>
            {!formData.destination && (
              <Alert severity="error">
                <span>Please select Destination. </span>
              </Alert>
            )}
          </>
        )}

        {searchPlaces.length > 0 ? (
          <ul className={s.searchSuggestion}>
            {searchPlaces.map((item) => (
              <li
                onClick={() => {
                  handleSelectDestination(
                    [parseFloat(item.lon), parseFloat(item.lat)],
                    item
                  );
                  setMapCenter([parseFloat(item.lon), parseFloat(item.lat)]);
                }}
              >
                <Place /> <span>{item.display_name}</span>
              </li>
            ))}
          </ul>
        ) : (
          (formData.source !== "" || formData.destination !== "") && (
            <ul className={s.searchSuggestion}>
              <li>
                <span>No Places Found</span>
              </li>
            </ul>
          )
        )}
      </div>
      <OLMap
        features={features}
        markerFeatures={markerFeatures}
        setMarkerFeature={setMarkerFeature}
        setRouteFeatures={setRouteFeatures}
        routeFeatures={routeFeatures}
        className={s.mapContainer}
        center={mapCenter}
        userLocation={userLocation}
        handleSelectDestination={handleSelectDestination}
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
