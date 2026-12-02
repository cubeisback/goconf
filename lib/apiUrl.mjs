// NODE_ENV is also production on the dev server; use the deployment version.
export function getApiOrigin() {
  const version = process.env.NEXT_PUBLIC_VERSION;
  return version === 'dev' || version === 'local' ||
    (!version && process.env.NODE_ENV !== 'production')
    ? 'https://dev.goconf.ru'
    : 'https://goconf.ru';
}

export function getApiUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return `${getApiOrigin()}${url.startsWith('/') ? '' : '/'}${url}`;
}
