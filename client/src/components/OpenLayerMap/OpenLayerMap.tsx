import { Feature, Map, MapBrowserEvent, View } from "ol";
import { Coordinate } from "ol/coordinate";
import Polyline from "ol/format/Polyline";
import { Point } from "ol/geom";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import "ol/ol.css";
import { useGeographic } from "ol/proj";
import { OSM } from "ol/source";
import VectorSource from "ol/source/Vector";
import Fill from "ol/style/Fill";
import Icon from "ol/style/Icon";
import Stroke from "ol/style/Stroke";
import Style from "ol/style/Style";
import Text from "ol/style/Text";
import { useEffect, useRef, useState } from "react";
import busStationIcon from "../../Images/busStation.png";
import userIcon from "../../Images/marker.png";
import { RoutePoints, Station } from "../../types/map";

type Props = {
  stations: Station[];
  className: string;
  routePoints: RoutePoints | null;
};

export const OpenLayerMap = ({ stations, className, routePoints }: Props) => {
  const mapDivRef = useRef<HTMLDivElement>(null);
  useGeographic();
  const [olMap, setOlMap] = useState<Map>();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [routeFeatures, setRouteFeatures] = useState<Feature[]>([]);

  const createRoute = async (start: Coordinate, end: Coordinate) => {
    let point1 = start.join(",");
    let point2 = end.join(",");

    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${point1};${point2}`
    );
    const resData = await res.json();

    var route = new Polyline({
      factor: 1e5,
    }).readGeometry(resData.routes[0].geometry);

    const lineFeature = new Feature(route);
    lineFeature.setStyle(
      new Style({
        stroke: new Stroke({
          color: "#6060f7",
          width: 5,
        }),
      })
    );

    setRouteFeatures([lineFeature]);
  };

  useEffect(() => {
    let map: Map;
    if (mapDivRef.current) {
      const vectorSource = new VectorSource({ features });
      const vectorLayer = new VectorLayer({
        source: vectorSource,
      });
      map = new Map({
        target: mapDivRef.current,
        layers: [
          new TileLayer({
            source: new OSM(),
          }),
          vectorLayer,
        ],
        view: new View({
          center: [72.4979519, 23.0346735],
          zoom: 12,
        }),
      });

      setOlMap(map);
    }
    getUserLocation();
    return () => {
      map.setTarget(undefined);
    };
  }, []);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;

        const marker = new Feature(new Point([longitude, latitude]));

        marker.setStyle(
          new Style({
            image: new Icon({
              src: userIcon,
              height: 40,
              width: 40,
            }),
            text: new Text({
              fill: new Fill({
                color: "#ff532e",
              }),
              backgroundFill: new Fill({
                color: "white",
              }),
              font: "16px Arial",
              textAlign: "center",
              text: "You",
              offsetY: -26,
            }),
          })
        );
        setFeatures((prev) => [...prev, marker]);
      });
    }
  };

  useEffect(() => {
    const handleOnMapClick = (e: MapBrowserEvent<any>) => {
      // addMarker(e.coordinate)
    };
    if (olMap) {
      const vectorSource = olMap
        .getLayers()
        .item(1) as VectorLayer<VectorSource>;
      const vectorSource1 = vectorSource.getSource() as VectorSource;
      vectorSource1.clear();
      vectorSource1.addFeatures([...features, ...routeFeatures]);

      olMap.on("click", handleOnMapClick);
    }

    return () => {
      olMap?.un("click", handleOnMapClick);
    };
  }, [features, routeFeatures, olMap]);

  useEffect(() => {
    const stationMarkers = stations.map((item: Station) => {
      const marker = new Feature(
        new Point([item.location.lng, item.location.lat])
      );

      marker.setStyle(
        new Style({
          image: new Icon({
            src: busStationIcon,
            height: 40,
            width: 40,
          }),
          text: new Text({
            fill: new Fill({
              color: "#ff532e",
            }),
            backgroundFill: new Fill({
              color: "white",
            }),
            font: "16px Arial",
            textAlign: "center",
            text: item.name,
            offsetY: -26,
          }),
        })
      );

      return marker;
    });

    setFeatures((prev) => [...prev, ...stationMarkers]);
  }, [stations]);

  useEffect(() => {
    if (routePoints) {
      createRoute(
        [routePoints.source.location.lng, routePoints.source.location.lat],
        [
          routePoints.destination.location.lng,
          routePoints.destination.location.lat,
        ]
      );
    }
    setRouteFeatures([]);
  }, [routePoints]);

  return <div ref={mapDivRef} className={className}></div>;
};
