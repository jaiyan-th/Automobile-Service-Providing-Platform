import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#E3E6EC] bg-[#0B0D17] px-4 py-6 text-[#A1A7B3]">
      <div className="flex items-center justify-between gap-2">
        <BrandLogo theme="dark" />
        <span className="text-[11px] text-[#7E8594]">© {new Date().getFullYear()} RoadConnect</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12px]">
        <Link to="/about" className="hover:text-[#FED600]">
          About
        </Link>
        <Link to="/faq" className="hover:text-[#FED600]">
          FAQ
        </Link>
        <Link to="/contact" className="hover:text-[#FED600]">
          Contact
        </Link>
        <Link to="/privacy" className="hover:text-[#FED600]">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-[#FED600]">
          Terms
        </Link>
        <Link to="/signup?role=provider" className="text-[#FED600] hover:underline">
          Partner With Us
        </Link>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-[#7E8594]">
        Bookings and pricing are confirmed directly with verified providers via Call or WhatsApp.
      </p>
    </footer>
  );
}
