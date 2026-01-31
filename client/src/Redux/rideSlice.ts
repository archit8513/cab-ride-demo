import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RideState {
  pickUpPoint: number[] | null;
  dropOffPoint: number[] | null;
  pickUpLocation: string | null;
  dropOffLocation: string | null;
  cabId: string | null;
  cabRequestId: string | null;
}

const initialState: RideState = {
  pickUpPoint: null,
  dropOffPoint: null,
  pickUpLocation: null,
  dropOffLocation: null,
  cabId: null,
  cabRequestId: null,
};

const rideSlice = createSlice({
  name: "ride",
  initialState,
  reducers: {
    setCabRide: (
      state,
      action: PayloadAction<{
        pickUpPoint: number[];
        dropOffPoint: number[];
        pickUpLocation: string;
        dropOffLocation: string;
        cabRequestId: string;
      }>
    ) => {
      state.pickUpLocation = action.payload.pickUpLocation;
      state.pickUpPoint = action.payload.pickUpPoint;
      state.dropOffLocation = action.payload.dropOffLocation;
      state.dropOffPoint = action.payload.dropOffPoint;
      state.cabRequestId = action.payload.cabRequestId;
    },
    clearCabRide: (state) => {
      state.pickUpLocation = null;
      state.pickUpPoint = null;
      state.dropOffLocation = null;
      state.dropOffPoint = null;
      state.cabId = null;
      state.cabRequestId = null;
    },
    setCabId: (state, action: PayloadAction<string>) => {
      state.cabId = action.payload;
    },
  },
});

export const { setCabRide, clearCabRide, setCabId } = rideSlice.actions;
export default rideSlice.reducer;
