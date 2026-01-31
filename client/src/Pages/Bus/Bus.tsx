import { ArrowDownward, ArrowUpward } from "@mui/icons-material";
import {
  Button,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { AddBusData, defaultAddBusData } from "../../types/Bus";
import { Station } from "../../types/map";
import s from "./Bus.module.scss";
import apiService from "../../service/apiService";
import { useDispatch } from "react-redux";
// import { API_URL } from "../../constant/general"

export const Bus = () => {
  const dispatch = useDispatch();

  const [stations, setStations] = useState<Station[]>([]);
  const orderRef = useRef(1);
  const [formData, setFormData] = useState<AddBusData>(defaultAddBusData);

  const fetchStations = async () => {
    const resData = await apiService<Station[]>({
      endPoint: `${process.env.REACT_APP_API_URL}/stations`,
      method: "GET",
      dispatch,
    });

    if (resData) setStations(resData);
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const handleOrderUp = (stationId: string, currentOrder: number) => {
    if (currentOrder > 1) {
      setFormData((prev) => ({
        ...formData,
        stations: prev.stations.map((s) => {
          if (s.station.id === stationId)
            return {
              ...s,
              order: currentOrder - 1,
            };
          if (s.order === currentOrder - 1)
            return {
              ...s,
              order: currentOrder,
            };

          return s;
        }),
      }));
    }
  };

  const handleOrderDown = (stationId: string, currentOrder: number) => {
    if (currentOrder < orderRef.current - 1) {
      setFormData((prev) => ({
        ...formData,
        stations: prev.stations.map((s) => {
          if (s.station.id === stationId)
            return {
              ...s,
              order: currentOrder + 1,
            };
          if (s.order === currentOrder + 1)
            return {
              ...s,
              order: currentOrder,
            };

          return s;
        }),
      }));
    }
  };

  const handleClear = () => {
    orderRef.current = 1;
    setFormData(defaultAddBusData);
  };

  const handleSubmit = async () => {
    await apiService({
      endPoint: `${process.env.REACT_APP_API_URL}/bus`,
      method: "POST",
      payload: formData,
      dispatch,
    });
    setFormData(defaultAddBusData);
  };

  return (
    <div className={s.container}>
      <div>
        <div className={s.fromDiv}>
          <span className={s.title}>Add Bus</span>

          <TextField
            variant="outlined"
            placeholder="Bus Name"
            label="Bus Name"
            className={s.input}
            value={formData.busName}
            onChange={(e) =>
              setFormData({ ...formData, busName: e.target.value })
            }
            fullWidth
          />
          <TextField
            variant="outlined"
            placeholder="Bus Code"
            label="Bus Code"
            className={s.input}
            value={formData.busCode}
            onChange={(e) =>
              setFormData({ ...formData, busCode: e.target.value })
            }
            fullWidth
          />
          <TextField
            variant="outlined"
            placeholder="Frequency (Per day)"
            label="Frequency (Per day)"
            className={s.input}
            value={formData.frequency}
            onChange={(e) =>
              setFormData({ ...formData, frequency: e.target.value })
            }
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">
              Select Stations
            </InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={""}
              className={s.select}
              label="Source"
              onChange={(v) => {}}
            >
              {stations
                .filter(
                  (item) =>
                    !formData.stations.map((s) => s.station).includes(item)
                )
                .map((item) => (
                  <MenuItem
                    value={item.id}
                    key={`destination-${item.id}`}
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        stations: [
                          ...prev.stations,
                          {
                            station: item,
                            order: orderRef.current,
                          },
                        ],
                      }));
                      orderRef.current++;
                    }}
                  >
                    {item.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <div className={s.buttonWrapper}>
            <Button className={s.primaryButton} onClick={handleSubmit}>
              Submit
            </Button>
            <Button className={s.secondaryButton} onClick={handleClear}>
              Clear
            </Button>
          </div>
        </div>
        <div className={s.selectedStationContainer}>
          <span className={s.title}>Station in Order</span>
          <div>
            {formData.stations
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <div
                  key={`selected-${item.order}`}
                  className={s.selectedStationDiv}
                >
                  <span>{item.order}</span>
                  <span>{item.station.name}</span>
                  <div>
                    <IconButton
                      onClick={() => handleOrderUp(item.station.id, item.order)}
                    >
                      <ArrowUpward />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        handleOrderDown(item.station.id, item.order)
                      }
                    >
                      <ArrowDownward />
                    </IconButton>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
