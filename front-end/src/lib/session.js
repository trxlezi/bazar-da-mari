export function setStoredToken(token) {
  if (token) {
    localStorage.setItem("bazar_token", token);
    return;
  }

  localStorage.removeItem("bazar_token");
}
