import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Axios instance that always sends cookies
export const authApi = axios.create({
  baseURL: API,
  withCredentials: true,
});

export const AUTH_API = API;
