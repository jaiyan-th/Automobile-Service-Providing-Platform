import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="site-footer w-full border-t border-[#1E293B] bg-[#0B1320] text-[#CBD5E1]">
      <div className="mx-auto w-full px-4 py-14 sm:px-8 lg:px-14 lg:py-20 xl:px-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
          <div className="space-y-4 md:col-span-4">
            <div className="origin-left scale-110">
              <BrandLogo theme="dark" />
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              Verified car rentals, cab services, and on-site roadside assistance across India.
              Bookings and pricing are confirmed directly with providers via Call or WhatsApp.
            </p>
          </div>

          <div className="space-y-4 md:col-span-2">
            <p className="font-poppins text-xs font-bold uppercase tracking-wider text-white sm:text-sm">
              Services
            </p>
            <ul className="space-y-3 text-sm sm:text-[15px]">
              <li>
                <Link to="/explore" className="transition hover:text-[#38BDF8]">
                  Explore Nearby
                </Link>
              </li>
              <li>
                <Link to="/rentals" className="transition hover:text-[#38BDF8]">
                  Car Rentals
                </Link>
              </li>
              <li>
                <Link to="/cabs" className="transition hover:text-[#38BDF8]">
                  Cab Services
                </Link>
              </li>
              <li>
                <Link to="/roadside-assistance" className="transition hover:text-[#38BDF8]">
                  Roadside Help
                </Link>
              </li>
              <li>
                <Link to="/ai-assistant" className="transition hover:text-[#38BDF8]">
                  RoadConnect AI
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4 md:col-span-2">
            <p className="font-poppins text-xs font-bold uppercase tracking-wider text-white sm:text-sm">
              Company
            </p>
            <ul className="space-y-3 text-sm sm:text-[15px]">
              <li>
                <Link to="/about" className="transition hover:text-[#38BDF8]">
                  About
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition hover:text-[#38BDF8]">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-[#38BDF8]">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition hover:text-[#38BDF8]">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-[#38BDF8]">
                  Terms
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4 md:col-span-4">
            <p className="font-poppins text-xs font-bold uppercase tracking-wider text-white sm:text-sm">
              For Providers
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              List your garage, fleet, or cab service and receive direct customer calls with zero
              commission.
            </p>
            <div className="pt-1">
              <Link
                to="/signup?role=provider"
                className="inline-flex items-center rounded-[8px] bg-[#056CB8] px-6 py-3 font-poppins text-sm font-semibold text-white shadow-sm transition hover:bg-[#045694]"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-8 text-xs text-[#94A3B8] sm:text-sm">
          <span>© {new Date().getFullYear()} RoadConnect. All rights reserved.</span>
          <span>Available as Website &amp; Installable Mobile App</span>
        </div>
      </div>
    </footer>
  );
}
