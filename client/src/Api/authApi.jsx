import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:8080/api/auth", 
    withCredentials: true,
  });

export const registration = (data) =>API.post('/registration',data)
export const verifyOTP = (email,otp) =>API.post('/verify-otp',{email,otp})
export const logIn = (email,password) =>API.post('/login',{email,password})
export const verifyUser = () =>API.get('/verify-user')
export const logOut = () =>API.get('/log-out')
export const getUser = (id) =>API.get(`/get-user/${id}`)