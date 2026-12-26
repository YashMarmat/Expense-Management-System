import { resource, api } from "./api";
export default {
  ...resource("transactions"),
  get: (id) => api("transactions/" + id),
};
