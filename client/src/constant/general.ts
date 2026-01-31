export const API_URL = "http://localhost:4000";
export enum HTTP_STATUS_CODES {
  OK = 200,
  NOT_FOUND = 404,
  CREATED = 201,
  UNAUTHORIZED = 401,
  INVALID_TOKEN = 403,
}

export enum Roles {
  User = "User",
  Driver = "Driver",
}

export const Token = "token";
