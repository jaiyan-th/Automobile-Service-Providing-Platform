/**
 * Normalize a phone number to E.164 (defaulting 10-digit Indian numbers to +91).
 */
export function normalizeToE164(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    return digits;
  }
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  return `+${digits}`;
}

export function buildTelLink(phone: string): string {
  return `tel:${normalizeToE164(phone)}`;
}

export function buildWhatsAppLink(
  phone: string,
  message: string,
  includeLocation?: { lat: number; lng: number } | null,
): string {
  const e164Digits = normalizeToE164(phone).replace('+', '');
  let fullMessage = message.trim();
  if (includeLocation) {
    fullMessage += `\n\nMy current location: https://maps.google.com/?q=${includeLocation.lat.toFixed(5)},${includeLocation.lng.toFixed(5)}`;
  }
  return `https://wa.me/${e164Digits}?text=${encodeURIComponent(fullMessage)}`;
}

export function buildRoadsideEnquiryMessage(problemLabel?: string): string {
  if (problemLabel) {
    return `Hello, I found your business through RoadConnect. My vehicle has a ${problemLabel}, and I need roadside assistance. Are you available?`;
  }
  return 'Hello, I found your business through RoadConnect. I need roadside assistance for my vehicle. Are you available?';
}

export function buildRentalEnquiryMessage(vehicleName?: string): string {
  if (vehicleName) {
    return `Hello, I found your business through RoadConnect. I would like to enquire about ${vehicleName} rental availability and pricing.`;
  }
  return 'Hello, I found your business through RoadConnect. I would like to enquire about car rental availability and pricing.';
}
