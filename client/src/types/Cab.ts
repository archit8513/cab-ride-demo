import { Feature } from "ol";
import { Coordinate } from "ol/coordinate";

export interface Cab {
  id: string;
  driverName: string;
  lat: number;
  lng: number;
}

export interface RoutePoints {
  source: Coordinate | undefined;
  destination: Coordinate | undefined;
}

export enum MapLayer {
  Standard = "Standard",
  Humanitarian = "Humanitarian",
}

export interface MarkerFeature {
  source: Feature | undefined;
  destination: Feature | undefined;
  searchLocation: Feature | undefined;
}

export enum RouteType {
  Car = "routed-car",
  Bike = "routed-bike",
}

export interface SearchLocationResponse {
  place_id: number;
  osm_id: number;
  lat: string;
  lon: string;
  category: string;
  type: string;
  place_rank: number;
  importance: number;
  addresstype: string;
  name: string;
  display_name: string;
}

export interface CabDetailResponse {
  _id: string;
  driverName: string;
  lat: number;
  lng: number;
  cabPhoto: string;
}

export interface CabRequestDetailResponse {
  _id: string;
  cabId: string;
  pickUpPoint: number[];
  dropOffPoint: number[];
  pickUpLocation: string;
  dropOffLocation: string;
}

export interface RequestAnalysisData {
  _id: string;
  userName: string;
  pickUpPoint: number[];
  dropOffPoint: number[];
  pickUpLocation: string;
  dropOffLocation: string;
  driverName: string;
  isDeleted: boolean;
}

export interface RequestAnalysisApiResponse {
  totalRecords: number;
  data: RequestAnalysisData[];
}
