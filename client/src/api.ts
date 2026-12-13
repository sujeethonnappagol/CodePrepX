import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:4000/api',withCredentials:true});
api.interceptors.response.use(response=>response,error=>{const url=String(error.config?.url||'');if(error.response?.status===401&&!url.startsWith('/auth/'))window.location.assign('/login');return Promise.reject(error)});
