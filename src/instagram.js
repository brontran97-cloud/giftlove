export function parseInstagramUrl(value) {
  try {
    const url = new URL(value.trim());
    if (!["instagram.com", "www.instagram.com"].includes(url.hostname.toLowerCase())) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (!parts.length) return null;
    const type = ["p", "reel", "tv"].includes(parts[0]) ? "post" : "profile";
    if (type === "post" && !/^[a-zA-Z0-9_-]+$/.test(parts[1] || "")) return null;
    if (type === "profile" && !/^[a-zA-Z0-9._]{1,30}$/.test(parts[0])) return null;
    if (type === "profile" && parts.length !== 1) return null;
    return { type, username: type === "profile" ? parts[0] : null, shortcode: type === "post" ? parts[1] : null };
  } catch { return null; }
}
