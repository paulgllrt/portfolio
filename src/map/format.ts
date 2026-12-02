export function formatNumber(value: number, digits: number): string {
  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatLat(lat: number, digits = 4): string {
  return `${formatNumber(Math.abs(lat), digits)}° ${lat >= 0 ? 'N' : 'S'}`;
}

export function formatLng(lng: number, digits = 4): string {
  return `${formatNumber(Math.abs(lng), digits)}° ${lng >= 0 ? 'E' : 'O'}`;
}
