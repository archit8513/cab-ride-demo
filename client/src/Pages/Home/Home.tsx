import {
  Alert,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { useEffect, useState } from "react";
import { OpenLayerMap } from "../../components/OpenLayerMap";
import {
  FromData,
  RoutePoints,
  Station,
  defaultFormData,
} from "../../types/map";
import s from "./Home.module.scss";
// import { API_URL } from "../../constant/general"
import { AddBusData } from "../../types/Bus";
import { East } from "@mui/icons-material";
import apiService from "../../service/apiService";
import { useDispatch } from "react-redux";
export const Home = () => {
  const dispatch = useDispatch();

  const [stations, setStations] = useState<Station[]>([]);
  const [formData, setFormData] = useState<FromData>(defaultFormData);
  const [routePoints, setRoutePoints] = useState<RoutePoints | null>(null);
  const [busRoutes, setBusRoutes] = useState<AddBusData[]>([]);
  const fetchStations = async () => {
    const resData = await apiService<Station[]>({
      endPoint: `${process.env.REACT_APP_API_URL}/stations`,
      method: "GET",
      dispatch,
    });

    setStations(resData ?? []);
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const fetchRouteBus = async (source: Station, destination: Station) => {
    const resData = await apiService<AddBusData[]>({
      endPoint: `${process.env.REACT_APP_API_URL}/bus`,
      method: "GET",
      dispatch,
    });

    if (resData) {
      const bus = resData.filter((item) => {
        const sourceStation = item.stations.find(
          (station) => station.station.id === source.id
        );
        const destinationStation = item.stations.find(
          (station) => station.station.id === destination.id
        );

        if (
          sourceStation &&
          destinationStation &&
          sourceStation.order < destinationStation.order
        )
          return true;

        return false;
      });
      setBusRoutes(bus);
    }
  };

  const handleFindRoute = () => {
    const source = stations.find((item) => item.id === formData.source);
    const destination = stations.find(
      (item) => item.id === formData.destination
    );
    if (source && destination) {
      setRoutePoints({
        source: source,
        destination: destination,
      });
      fetchRouteBus(source, destination);
    }
  };

  return (
    <div className={s.container}>
      <div className={s.formContainer}>
        <div className={s.formDiv}>
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Source</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={formData.source}
              className={s.select}
              label="Source"
              onChange={(v) =>
                setFormData({ ...formData, source: v.target.value })
              }
            >
              {stations
                .filter((item) => !(item.id === formData.destination))
                .map((item) => (
                  <MenuItem value={item.id} key={`source-${item.id}`}>
                    {item.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Destination</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={formData.destination}
              className={s.select}
              label="Source"
              onChange={(v) =>
                setFormData({ ...formData, destination: v.target.value })
              }
            >
              {stations
                .filter((item) => !(item.id === formData.source))
                .map((item) => (
                  <MenuItem value={item.id} key={`destination-${item.id}`}>
                    {item.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <div className={s.buttonWrapper}>
            <Button className={s.primaryButton} onClick={handleFindRoute}>
              Find Route
            </Button>
            <Button
              className={s.secondaryButton}
              onClick={() => {
                setFormData(defaultFormData);
                setRoutePoints(null);
                setBusRoutes([]);
              }}
            >
              Clear
            </Button>
          </div>
        </div>
        <div className={s.busRoutes}>
          {busRoutes.length > 0 ? (
            busRoutes.map((bus) => (
              <div className={s.route} key={bus.busCode}>
                <div>
                  <span>{bus.busCode}</span>
                  <span>({bus.busName})</span>
                </div>
                <div>
                  <span>{routePoints?.source.name}</span>
                  <East />
                  <span>{routePoints?.destination.name}</span>
                </div>
              </div>
            ))
          ) : (
            <Alert severity="info" className={s.alertBox}>
              <span>No Route Found</span>
            </Alert>
          )}
        </div>
      </div>

      <OpenLayerMap
        stations={stations}
        className={s.mapContainer}
        routePoints={routePoints}
      />
    </div>
  );
};
