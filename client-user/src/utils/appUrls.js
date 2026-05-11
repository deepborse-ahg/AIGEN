function trimTrailingSlash(value) {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function getUserAppBaseUrl() {
  const configured = import.meta.env.VITE_USER_APP_URL;

  if (configured) {
    return trimTrailingSlash(configured);
  }

  return trimTrailingSlash(window.location.origin);
}

export function buildUserAppUrl(pathname) {
  return `${getUserAppBaseUrl()}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
