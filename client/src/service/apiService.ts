import { logoutUser } from "../Redux/userSlice";
import { HTTP_STATUS_CODES } from "../constant/general";
import { ApiProps } from "../types/Api";
import { ToasterNotify } from "../components/Toster";
import { setLoading } from "../Redux/loadingSlice";
const apiService = async <T>(props: ApiProps): Promise<T | undefined> => {
  const { endPoint, method, payload, dispatch, isFormData } = props;
  dispatch?.(setLoading(true));
  try {
    const res = await fetch(endPoint, {
      method: method,
      body: payload
        ? isFormData
          ? (payload as FormData)
          : JSON.stringify(payload)
        : undefined,
      headers: isFormData ? {} : { "content-Type": "application/json" },
      credentials: "include",
    });
    if (
      res.status === HTTP_STATUS_CODES.UNAUTHORIZED ||
      res.status === HTTP_STATUS_CODES.INVALID_TOKEN
    ) {
      dispatch?.(logoutUser());
    }
    return (await res.json()) as T;
  } catch (error) {
    console.log("API Error: ", error);
    ToasterNotify({
      errors: ["Something went wrong."],
    });
  } finally {
    dispatch?.(setLoading(false));
  }
};

export default apiService;
