const TOKEN_KEY = 'access_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Calls the Flask API. Returns the JSON, or throws an Error with the message from the backend.
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const isFile = body instanceof FormData;
  if (body && !isFile) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch('https://jb404.pythonanywhere.com' + path, { method, headers, body: body && !isFile ? JSON.stringify(body) : body });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'));
    const error = new Error(data?.detail ?? 'Something went wrong on the server. Try again in a moment.');
    error.status = response.status;
    throw error;
  }
  return data;
}
