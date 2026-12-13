export function endpoint(value) {
  if (!/^https:[/][/][a-z0-9.-]+(?::[0-9]+)?[/]?$/i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.hostname.includes('.') && !/^[0-9.]+$/.test(url.hostname) && url.port !== '0' &&
      url.hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) ? url : null;
  } catch { return null; }
}
