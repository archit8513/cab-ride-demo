import { useNavigate } from "react-router-dom";
import s from "./Navbar.module.scss";

import { AccountCircle, Feed, Logout } from "@mui/icons-material";
import { IconButton, Menu, MenuItem } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { logoutUser } from "../../Redux/userSlice";
import { ROUTES } from "../../constant/routes";
import { useState } from "react";
import { Roles } from "../../constant/general";
export const Navbar = () => {
  const { isLoggedIn, email, role } = useSelector(
    (state: RootState) => state.user
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate(ROUTES.LOGIN);
  };

  const handleMyProfileClick = () => {
    handleClose();
    navigate(ROUTES.PROFILE);
  };
  const handleSocialFeedClick = () => {
    handleClose();
    navigate(ROUTES.FEED);
  };
  return (
    <div className={s.navbar}>
      <div className={s.logo} onClick={() => navigate(ROUTES.CAB)}>
        <span>WayFinder </span>
      </div>
      {isLoggedIn && (
        <div className={s.userDetail}>
          <span>{email}</span>
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            color="inherit"
            onClick={handleMenu}
          >
            <AccountCircle />
          </IconButton>
          <Menu
            id="menu-appbar"
            className={s.menu}
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            keepMounted
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            {role === Roles.Driver && (
              <MenuItem onClick={handleMyProfileClick} className={s.menuItem}>
                <AccountCircle
                  style={{
                    margin: "0px 10px",
                  }}
                />
                My Profile
              </MenuItem>
            )}
            {role === Roles.User && (
              <MenuItem onClick={handleSocialFeedClick} className={s.menuItem}>
                <Feed
                  style={{
                    margin: "0px 10px",
                  }}
                />
                Social Feed
              </MenuItem>
            )}
          </Menu>
          <IconButton
            size="large"
            aria-label="LogOut"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            color="inherit"
            onClick={handleLogout}
          >
            <Logout />
          </IconButton>
        </div>
      )}
    </div>
  );
};
