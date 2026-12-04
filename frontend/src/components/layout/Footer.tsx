import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="site-footer border-t border-[#18181B] bg-[#09090B] px-4 py-6 text-[#A5A5A5]">
      <div className="flex items-center justify-between gap-2">
        <BrandLogo theme="dark" />
        <span className="text-[11px] text-[#757575]">© {new Date().getFullYear()} RoadConnect</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12px]">
        <Link to="/about" className="hover:text-[#E7FE54]">
          About
        </Link>
        <Link to="/faq" className="hover:text-[#E7FE54]">
          FAQ
        </Link>
        <Link to="/contact" className="hover:text-[#E7FE54]">
          Contact
        </Link>
        <Link to="/privacy" className="hover:text-[#E7FE54]">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-[#E7FE54]">
          Terms
        </Link>
        <Link to="/signup?role=provider" className="font-semibold text-[#E7FE54] hover:underline">
          Partner With Us
        </Link>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-[#757575]">
        Bookings and pricing are confirmed directly with verified providers via Call or WhatsApp.
      </p>
    </footer>
  );
}
