import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api/files",
  withCredentials: true,
});

// Upload file
export const uploadFile = (formData) =>
  API.post("/upload-file", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Get all files for a user
export const getFiles = (userId) => API.get(`/get-files/${userId}`);

// Get single file by id
export const getSingleFile = (id) => API.get(`/get-single-file/${id}`);


