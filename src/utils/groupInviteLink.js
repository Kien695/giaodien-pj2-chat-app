export function getGroupInvitePath(value, origin) {
  if (typeof value !== "string" || /\s/.test(value.trim())) return null;

  try {
    const url = new URL(value.trim());
    const validPath = /^\/invite\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
    if (url.origin === origin && !url.username && !url.password && !url.search && !url.hash && validPath.test(url.pathname)) {
      return url.pathname;
    }
  } catch {
    // Tin nhắn văn bản thông thường không có URL hợp lệ.
  }
  return null;
}
