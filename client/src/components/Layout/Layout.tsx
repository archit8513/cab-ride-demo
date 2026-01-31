import { Outlet } from "react-router-dom"
import { Navbar } from "../Navbar"
import s from "./Layout.module.scss"

export const Layout = () => {
  return (
    <div className={s.container}>
      <Navbar />
      <Outlet />
    </div>
  )
}
