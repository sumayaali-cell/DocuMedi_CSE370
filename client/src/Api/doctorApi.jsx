import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api/doctors",
  withCredentials: true,
});

export const postDoctor = (data) => API.post("/post-doctor", data);

export const getDoctor = () => API.get("/get-doctor");



  