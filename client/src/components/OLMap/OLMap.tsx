import { Clear, Layers, MyLocation, Search } from "@mui/icons-material"
import { Feature, Map, MapBrowserEvent, View } from "ol"
import { Coordinate } from "ol/coordinate"
import TileLayer from "ol/layer/Tile"
import VectorLayer from "ol/layer/Vector"
import "ol/ol.css"
import { useGeographic } from "ol/proj"
import { OSM } from "ol/source"
import VectorSource from "ol/source/Vector"
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react"
import userIcon from "../../Images/marker.png"

import { Button, TextField } from "@mui/material"
import { Geometry } from "ol/geom"
import { MapLayer, MarkerFeature } from "../../types/Cab"
import { getPointMarker } from "../../util/cab"
import { ToasterNotify } from "../Toster"
import s from "./OLMap.module.scss"

type Props = {
  features: Feature[]
  markerFeatures: MarkerFeature
  setMarkerFeature: Dispatch<SetStateAction<MarkerFeature>>
  routeFeatures: Feature[]
  setRouteFeatures: Dispatch<SetStateAction<Feature<Geometry>[]>>
  className: string
  center: Coordinate | undefined
  userLocation?: Coordinate
  handleSelectDestination: (point: Coordinate) => void
  setAskLocationModalOpen: Dispatch<SetStateAction<boolean>>
}

export const OLMap = ({
  features,
  markerFeatures,
  setMarkerFeature,
  className,
  center,
  handleSelectDestination,
  routeFeatures,
  userLocation,
  setRouteFeatures,
  setAskLocationModalOpen,
}: Props) => {
  const mapDivRef = useRef<HTMLDivElement>(null)

  useGeographic()

  const [olMap, setOlMap] = useState<Map>()
  const [currentMapLayer, setCurrentMapLayer] = useState<string>(
    MapLayer.Standard
  )
  const [searchText, setSearchText] = useState("")

  useEffect(() => {
    let map: Map
    if (mapDivRef.current) {
      const vectorSource = new VectorSource({ features })
      const vectorLayer = new VectorLayer({
        source: vectorSource,
      })

      map = new Map({
        target: mapDivRef.current,
        layers: [
          new TileLayer({
            source: new OSM({
              attributions:
                "Data © OpenStreetMap contributors, ODbL 1.0. http://osm.org/copyright",
            }),
            visible: currentMapLayer === MapLayer.Standard,
          }),

          new TileLayer({
            source: new OSM({
              url: "https://{a-c}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
              attributions:
                "Map tiles by Stamen Design, under CC BY 4.0. Data by OpenStreetMap, under ODbL",
            }),
            visible: currentMapLayer === MapLayer.Humanitarian,
          }),
          vectorLayer,
        ],

        view: new View({
          center: userLocation ?? [72.573645, 23.022608],
          zoom: 15,
        }),
      })

      setOlMap(map)
    }
    return () => {
      map.setTarget(undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, currentMapLayer])

  useEffect(() => {
    const handleOnMapClick = (e: MapBrowserEvent<any>) => {
      let destinationSet = false
      olMap?.forEachFeatureAtPixel(e.pixel, (feature, layer) => {
        handleSelectDestination(
          feature.getGeometry()?.getExtent().slice(2) ?? e.coordinate
        )
        destinationSet = true
      })

      !destinationSet && handleSelectDestination(e.coordinate)
    }

    if (olMap) {
      const vectorSource = olMap
        .getLayers()
        .item(2) as VectorLayer<VectorSource>
      const vectorSource1 = vectorSource.getSource() as VectorSource
      vectorSource1.clear()
      const markers = [
        markerFeatures.destination,
        markerFeatures.searchLocation,
        markerFeatures.source,
      ].filter((item) => item !== undefined) as Feature[]
      vectorSource1.addFeatures([...features, ...markers, ...routeFeatures])

      olMap.on("click", handleOnMapClick)
    }

    return () => {
      olMap?.un("click", handleOnMapClick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [features, markerFeatures, routeFeatures, olMap])

  useEffect(() => {
    resetMapZoomCenter(center)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center])

  const resetMapZoomCenter = (center?: Coordinate) => {
    olMap?.getView().setZoom(15)
    olMap?.getView().setCenter(center ?? userLocation ?? [72.573645, 23.022608])
  }

  const switchMapLayers = () => {
    setCurrentMapLayer((prev) => {
      if (prev === MapLayer.Standard) return MapLayer.Humanitarian
      else return MapLayer.Standard
    })
  }

  const searchLocation = async () => {
    if (!searchText) return

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search.php?q=${searchText}&polygon_geojson=1&format=jsonv2`
    )

    const resData = await res.json()

    if (resData.length > 0) {
      const marker = getPointMarker(
        [resData[0].lon, resData[0].lat],
        userIcon,
        resData[0].name
      )
      setMarkerFeature((prev) => ({ ...prev, searchLocation: marker }))
      olMap?.getView().setCenter([resData[0].lon, resData[0].lat])
    } else {
      ToasterNotify({
        errors: ["Search Location not found"],
      })
    }
  }

  const onMyLocationClick = () => {
    if (!userLocation) {
      setAskLocationModalOpen(true)
      return
    }
    resetMapZoomCenter()
  }

  return (
    <>
      <div
        onClick={onMyLocationClick}
        className={s.myLocationIcon}
        title="My Location"
      >
        <MyLocation />
      </div>
      <div onClick={switchMapLayers} className={s.mapLayers} title="Map Layers">
        <Layers />
      </div>
      <div className={s.searchLocation}>
        <TextField
          className={s.input}
          fullWidth
          value={searchText}
          placeholder="Search Location"
          onChange={(e) => setSearchText(e.target.value)}
          slotProps={{
            input: {
              endAdornment: (
                <>
                  <Button onClick={() => setSearchText("")}>
                    <Clear />
                  </Button>
                  <Button className={s.primaryButton} onClick={searchLocation}>
                    <Search />
                  </Button>
                </>
              ),
            },
          }}
        />
      </div>
      <div ref={mapDivRef} className={className}></div>
    </>
  )
}
