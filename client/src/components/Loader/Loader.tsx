// src/components/Loader.tsx
import React from "react";
import { CircularProgress, Box } from "@mui/material";
import s from "./Loader.module.scss";

export const Loader = () => {
  return (
    <Box className={s.loaderContainer}>
      <CircularProgress className={s.loader} size={200} />
    </Box>
  );
};
