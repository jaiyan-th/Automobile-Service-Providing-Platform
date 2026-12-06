import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="site-footer w-full border-t border-[#1E293B] bg-[#0B1320] text-[#94A3B8]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <BrandLogo theme="dark" />
            <p className="max-w-sm text-xs leading-relaxed text-[#94A3B8]">
              Verified car rentals, cab services, and on-site roadside assistance across India.
              Bookings and pricing are confirmed directly with providers via Call or WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-xs md:col-span-4">
            <div className="space-y-2.5">
              <p className="font-poppins text-[11px] font-semibold uppercase tracking-wider text-white">
                Services
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/explore" className="hover:text-[#38BDF8]">
                    Explore Nearby
                  </Link>
                </li>
                <li>
                  <Link to="/rentals" className="hover:text-[#38BDF8]">
                    Car Rentals
                  </Link>
                </li>
                <li>
                  <Link to="/cabs" className="hover:text-[#38BDF8]">
                    Cab Services
                  </Link>
                </li>
                <li>
                  <Link to="/roadside-assistance" className="hover:text-[#38BDF8]">
                    Roadside Help
                  </Link>
                </li>
                <li>
                  <Link to="/ai-assistant" className="hover:text-[#38BDF8]">
                    RoadConnect AI
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-poppins text-[11px] font-semibold uppercase tracking-wider text-white">
                Company
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="hover:text-[#38BDF8]">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-[#38BDF8]">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#38BDF8]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#38BDF8]">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#38BDF8]">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="font-poppins text-[11px] font-semibold uppercase tracking-wider text-white">
              For Providers
            </p>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              List your garage, fleet, or cab service and receive direct customer calls with zero
              commission.
            </p>
            <Link
              to="/signup?role=provider"
              className="inline-flex items-center rounded-[6px] bg-[#056CB8] px-4 py-2 font-poppins text-xs font-semibold text-white transition hover:bg-[#045694]"
            >
              Partner With Us
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B] pt-5 text-[11px] text-[#64748B]">
          <span>© {new Date().getFullYear()} RoadConnect. All rights reserved.</span>
          <span>Available as Website &amp; Installable Mobile App</span>
        </div>
      </div>
    </footer>
  );
}
