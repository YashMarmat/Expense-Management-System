import { api, query } from "./api";
export const dashboard = (month) => api("dashboard/summary" + query({ month }));
