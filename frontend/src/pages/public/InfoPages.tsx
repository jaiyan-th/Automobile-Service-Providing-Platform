import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function AboutPage() {
  return (
    <div className="mx-auto w-full space-y-6 px-4 py-12 sm:px-8 lg:px-14 lg:py-16 xl:px-20">
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-sm space-y-4">
        <div className="h-[3px] w-12 bg-[#056CB8]" />
        <h1 className="font-heading text-3xl font-bold text-[#010101]">About RoadConnect</h1>
        <p className="text-[#333333] leading-relaxed">
          RoadConnect is an intelligent, location-based car rental, cab discovery, and roadside
          assistance platform built for travellers across India, starting with Tamil Nadu.
        </p>
        <p className="text-[#5C626E] leading-relaxed">
          Unlike generic business directories, RoadConnect combines problem-specific mechanic
          search, on-site repair filtering, live availability status, administrator verification,
          and our Continue Your Journey replacement transport workflow into a single unified
          experience.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="mx-auto w-full space-y-6 px-4 py-12 sm:px-8 lg:px-14 lg:py-16 xl:px-20">
      <h1 className="font-heading text-3xl font-bold text-[#010101]">Contact Us</h1>
      <p className="text-[#5C626E]">
        Need help with provider verification, listing updates, or platform feedback? Reach our
        support team.
      </p>
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 space-y-3 text-sm shadow-sm">
        <p>
          <strong className="text-[#010101]">Support Email:</strong> support@roadconnect.example
        </p>
        <p>
          <strong className="text-[#010101]">Region Focus:</strong> Tamil Nadu, India (Coimbatore ·
          Mettupalayam · Ooty · Madurai · Chennai)
        </p>
      </div>
    </div>
  );
}

export function FAQPage() {
  return (
    <div className="mx-auto w-full space-y-6 px-4 py-12 sm:px-8 lg:px-14 lg:py-16 xl:px-20">
      <h1 className="font-heading text-3xl font-bold text-[#010101]">
        Frequently Asked Questions
      </h1>
      <div className="space-y-4">
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
          <h3 className="font-heading font-bold text-[#010101]">
            How do I contact a service provider?
          </h3>
          <p className="mt-1 text-sm text-[#5C626E]">
            Every provider card includes direct Call and WhatsApp buttons with pre-filled enquiry
            messages.
          </p>
        </div>
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
          <h3 className="font-heading font-bold text-[#010101]">
            Are prices final on the platform?
          </h3>
          <p className="mt-1 text-sm text-[#5C626E]">
            Displayed prices are indicative. Final charges are confirmed directly with the provider.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto w-full space-y-4 px-4 py-12 sm:px-8 lg:px-14 lg:py-16 xl:px-20">
      <div className="rounded-[4px] border border-[#FDE047] bg-[#FFF8CC] p-3 text-xs text-[#854D0E]">
        Draft Legal Notice: Review with legal counsel before public production launch.
      </div>
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-sm space-y-4">
        <h1 className="font-heading text-3xl font-bold text-[#010101]">Privacy Policy</h1>
        <p className="text-sm text-[#5C626E] leading-relaxed">
          RoadConnect only requests your GPS location when you explicitly click "Use Current
          Location" or opt in to share coordinates with a provider via WhatsApp. We do not
          continuously track background location.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto w-full space-y-4 px-4 py-12 sm:px-8 lg:px-14 lg:py-16 xl:px-20">
      <div className="rounded-[4px] border border-[#FDE047] bg-[#FFF8CC] p-3 text-xs text-[#854D0E]">
        Draft Legal Notice: Review with legal counsel before public production launch.
      </div>
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-sm space-y-4">
        <h1 className="font-heading text-3xl font-bold text-[#010101]">Terms & Conditions</h1>
        <p className="text-sm text-[#5C626E] leading-relaxed">
          RoadConnect is a discovery platform connecting travellers with independent local service
          providers. All bookings, repair work, and payments occur directly between users and
          providers.
        </p>
      </div>
    </div>
  );
}

export function AccessDeniedPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <ShieldAlert className="h-12 w-12 text-[#E42527]" />
      <h1 className="mt-4 font-heading text-2xl font-bold text-[#010101]">403 — Access Denied</h1>
      <p className="mt-2 text-sm text-[#5C626E]">
        You do not have permission to view this page.
      </p>
      <Link to="/" className="mt-6">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <h1 className="font-heading text-4xl font-extrabold text-[#010101]">404</h1>
      <p className="mt-2 text-sm text-[#5C626E]">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-6">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
