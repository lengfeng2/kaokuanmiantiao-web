export function encodeBase64(str: string): string {
  try {
    return btoa(unescape(encodeURIComponent(str)));
  } catch (e) {
    return btoa(str);
  }
}

export function createDataURL(svgContent: string): string {
  return `data:image/svg+xml;base64,${encodeBase64(svgContent)}`;
}
