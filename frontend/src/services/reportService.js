import { api, query } from "./api";
export const summary = (params) => api("reports/summary" + query(params));
export const distribution = (params) =>
  api("analytics/category-wise" + query(params));
export const trends = (params) =>
  api("analytics/monthly-trends" + query(params));
export const comparison = (params) =>
  api("analytics/income-vs-expenses" + query(params));
