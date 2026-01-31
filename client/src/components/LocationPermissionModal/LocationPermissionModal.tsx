import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material"
import React from "react"
import s from "./LocationPermissionModal.module.scss"

type Props = {
  open: boolean
  onClose: () => void
  onClickOk: () => void
  onClickCancel: () => void
}

export const LocationPermissionModal = ({
  open,
  onClose,
  onClickCancel,
  onClickOk,
}: Props) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <DialogTitle id="alert-dialog-title">
        Let Us Know Your Location
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          To enhance your experience and find the best ride for you, please
          allow location access. This is necessary for accurate pickup and
          drop-off points. Without this, you won't be able to proceed.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClickOk} className={s.primaryButton}>
          Ok
        </Button>
        <Button className={s.secondaryButton} onClick={onClickCancel} autoFocus>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  )
}
