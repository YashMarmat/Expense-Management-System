let token;
export function setToken(value) {
  token = value;
}
export async function api(path, method = "GET", data, anonymous = false) {
  const session = anonymous ? null : token;
  const headers = {};
  if (session) headers.Authorization = "Bearer " + session;
  if (data) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch("/api/" + path, {
      method,
      headers,
      body: JSON.stringify(data),
    });
  } catch {
    throw Error("Connection failed. Check your network and try again.");
  }
  if (response.status === 401 && session && token === session)
    window.dispatchEvent(new Event("session-ended"));
  const text = await response.text();
  let result = null;
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      throw Error("Unexpected server response. Check the Flask connection.");
    }
  }
  if (!response.ok)
    throw Error(
      result?.error?.message ||
        "Request failed (" + response.status + "). Please retry.",
    );
  return result;
}
export function query(params = {}) {
  const values = Object.entries(params).filter(
    ([, value]) => value !== "" && value != null,
  );
  return "?" + new URLSearchParams(values);
}
export function resource(path) {
  return {
    list: (params) => api(path + query(params)),
    save: (data, id) =>
      id ? api(path + "/" + id, "PUT", data) : api(path, "POST", data),
    remove: (id) => api(path + "/" + id, "DELETE"),
  };
}
