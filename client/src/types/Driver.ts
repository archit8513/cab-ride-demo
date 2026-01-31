import { Coordinate } from "ol/coordinate";

export interface CabRequest {
  _id: string;
  cabId: string;
  pickUpPoint: Coordinate;
  dropOffPoint: Coordinate;
  pickUpLocation: string;
  dropOffLocation: string;
}
