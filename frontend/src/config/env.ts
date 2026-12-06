export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'RoadConnect',
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? '/api/v1' : 'http://localhost:8000/api/v1'),
  defaultLanguage: import.meta.env.VITE_DEFAULT_LANGUAGE || 'en',
  defaultSearchRadiusKm: Number(import.meta.env.VITE_DEFAULT_SEARCH_RADIUS_KM || 10),
  mapTileUrl:
    import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  mapAttribution:
    import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; OpenStreetMap contributors',
};
