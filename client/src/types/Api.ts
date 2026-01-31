export interface ApiProps {
  endPoint: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  payload?: any;
  isFormData?: boolean;
  dispatch?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: any;
}
