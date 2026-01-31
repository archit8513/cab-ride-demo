import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type ToasterProp = {
  errors?: string[];
  success?: string[];
};

export const ToasterNotify = (props: ToasterProp) => {
  if (props.errors) {
    props.errors.map((error: string) => {
      return toast.error(error, { position: "top-right" });
    });
  }
  if (props.success) {
    props.success.map((Msg: string) => {
      return toast.success(Msg, { position: "top-right" });
    });
  }
  return (
    <div>
      <ToastContainer />
    </div>
  );
};
