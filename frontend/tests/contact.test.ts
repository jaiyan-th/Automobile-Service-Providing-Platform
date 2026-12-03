import { describe, expect, it } from 'vitest';
import {
  buildRentalEnquiryMessage,
  buildRoadsideEnquiryMessage,
  buildTelLink,
  buildWhatsAppLink,
  normalizeToE164,
} from '../src/utils/contact';

describe('Contact link utilities', () => {
  it('normalizes 10-digit Indian phone numbers to E.164', () => {
    expect(normalizeToE164('9876543210')).toBe('+919876543210');
    expect(normalizeToE164('+91 98765-43210')).toBe('+919876543210');
  });

  it('builds tel and WhatsApp links with optional coordinates', () => {
    expect(buildTelLink('9876543210')).toBe('tel:+919876543210');

    const msg = buildRoadsideEnquiryMessage('Tyre Puncture');
    expect(msg).toContain('Tyre Puncture');

    const waUrl = buildWhatsAppLink('+919876543210', msg, { lat: 11.2995, lng: 76.9355 });
    expect(waUrl).toContain('https://wa.me/919876543210?text=');
    expect(waUrl).toContain('11.29950');
  });

  it('builds rental enquiry message', () => {
    expect(buildRentalEnquiryMessage('Toyota Innova')).toContain('Toyota Innova');
  });
});
