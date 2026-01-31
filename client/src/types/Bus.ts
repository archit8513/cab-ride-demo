import { Station } from "./map"

export interface SelectedStation {
  station: Station
  order: number
}

export interface AddBusData {
  busName: string
  busCode: string
  frequency: string
  stations: SelectedStation[]
}

export const defaultAddBusData: AddBusData = {
  busName: "",
  busCode: "",
  frequency: "",
  stations: [],
}
