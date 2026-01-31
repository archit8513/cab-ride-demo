import { Feature } from "ol"
import { Coordinate } from "ol/coordinate"
import { Point } from "ol/geom"
import Fill from "ol/style/Fill"
import Icon from "ol/style/Icon"
import Stroke from "ol/style/Stroke"
import Style from "ol/style/Style"
import Text from "ol/style/Text"

export const getPointMarker = (
  coordinate: Coordinate,
  IconSrc: string,
  label: string
) => {
  const marker = new Feature(new Point(coordinate))

  marker.setStyle(
    new Style({
      image: new Icon({
        src: IconSrc,
        height: 40,
        width: 25,
        anchor: [0.5, 1], // Center the icon
      }),

      text: new Text({
        fill: new Fill({
          color: "#ff532e", // Text color
        }),
        stroke: new Stroke({
          color: "#ffffff", // Stroke color for text outline
          width: 2, // Stroke width,
        }),
        backgroundFill: new Fill({
          color: "rgba(255, 255, 255, 0.8)",
        }),
        padding: [2, 6, 2, 6], // Padding around the text
        font: "bold 14px Arial", // Bold font for better visibility
        textAlign: "center",
        text: label,
        offsetY: -50, // Adjust text position
        overflow: true, // Allow text to overflow for long labels
      }),
    })
  )

  return marker
}

export const getCabMarker = (
  coordinate: Coordinate,
  iconSrc: string,
  label: string
) => {
  const marker = new Feature(new Point(coordinate))

  marker.setStyle(
    new Style({
      image: new Icon({
        src: iconSrc,
        height: 40,
        width: 40,
      }),
      text: new Text({
        fill: new Fill({
          color: "#ff532e", // Text color
        }),
        stroke: new Stroke({
          color: "#ffffff", // Stroke color for text outline
          width: 2, // Stroke width,
        }),
        backgroundFill: new Fill({
          color: "rgba(255, 255, 255, 0.5)",
        }),
        padding: [2, 6, 2, 6], // Padding around the text
        font: "bold 14px Arial", // Bold font for better visibility
        textAlign: "center",
        text: label,
        offsetY: -26,
      }),
    })
  )

  return marker
}

export const isArrivedLocation = (location: Coordinate, cab: Coordinate) => {
  if (
    Math.abs(location[0] - cab[0]) <= 0.00015 &&
    Math.abs(location[1] - cab[1]) <= 0.00015
  ) {
    return true
  }

  return false
}
