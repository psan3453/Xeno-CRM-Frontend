import axios from "axios";

const api = axios.create({
  baseURL: "https://xeno-crm-backend-09n6.onrender.com",
});

export default api;
