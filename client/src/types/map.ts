export interface Station {
  id: string
  name: string
  location: {
    lat: number
    lng: number
  }
}

export interface FromData {
  source: string
  destination: string
}

export const defaultFormData: FromData = {
  source: "",
  destination: "",
}

export interface RoutePoints {
  source: Station
  destination: Station
}
