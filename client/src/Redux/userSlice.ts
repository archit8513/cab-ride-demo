import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Token } from "../constant/general";
import Cookies from "js-cookie";

interface UserState {
  email: string | null;
  role: string | null;
  isLoggedIn: boolean;
  cabId: string | null;
}

const initialState: UserState = {
  email: null,
  role: null,
  isLoggedIn: false,
  cabId: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (
      state,
      action: PayloadAction<{ email: string; role: string }>
    ) => {
      state.email = action.payload.email;
      state.role = action.payload.role;
      state.isLoggedIn = true;
    },
    logoutUser: (state) => {
      state.email = null;
      state.role = null;
      state.isLoggedIn = false;
      state.cabId = null;
      Cookies.remove(Token);
    },
    setDriverCabId: (state, action: PayloadAction<string>) => {
      state.cabId = action.payload;
    },
  },
});

export const { setUser, logoutUser, setDriverCabId } = userSlice.actions;
export default userSlice.reducer;
