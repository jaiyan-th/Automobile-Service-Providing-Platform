import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function Footer() {
  return (
    <footer className="bg-[#0B0D17] text-[#A1A7B3]">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <BrandLogo theme="dark" />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#A1A7B3]">
              Your Journey. Your Ride. Your Roadside Support. Connecting travellers across Tamil
              Nadu with verified local rentals, cabs, and on-site mechanics.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-[4px] border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/80">
              <span className="h-2 w-2 rounded-full bg-[#089949]" />
              Direct Call & WhatsApp · Zero Middleman Fees
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-heading text-[13px] font-bold uppercase tracking-wider text-white">
              Apps & Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link to="/explore" className="transition-colors hover:text-[#FED600]">
                  Explore Services
                </Link>
              </li>
              <li>
                <Link to="/rentals" className="transition-colors hover:text-[#FED600]">
                  Car Rentals
                </Link>
              </li>
              <li>
                <Link to="/cabs" className="transition-colors hover:text-[#FED600]">
                  Cab Services
                </Link>
              </li>
              <li>
                <Link to="/roadside-assistance" className="transition-colors hover:text-[#FED600]">
                  Roadside Assistance
                </Link>
              </li>
              <li>
                <Link to="/continue-journey" className="transition-colors hover:text-[#FED600]">
                  Continue Your Journey
                </Link>
              </li>
              <li>
                <Link to="/ai-assistant" className="transition-colors hover:text-[#FED600]">
                  RoadConnect AI
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-heading text-[13px] font-bold uppercase tracking-wider text-white">
              Breakdown Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link
                  to="/roadside-assistance?problem=tyre_puncture"
                  className="transition-colors hover:text-[#FED600]"
                >
                  Tyre Puncture Assistance
                </Link>
              </li>
              <li>
                <Link
                  to="/roadside-assistance?problem=battery_failure"
                  className="transition-colors hover:text-[#FED600]"
                >
                  Battery Jump-Start
                </Link>
              </li>
              <li>
                <Link
                  to="/roadside-assistance?problem=engine_breakdown"
                  className="transition-colors hover:text-[#FED600]"
                >
                  Engine & Recovery Towing
                </Link>
              </li>
              <li>
                <Link
                  to="/roadside-assistance?problem=starting_issue"
                  className="transition-colors hover:text-[#FED600]"
                >
                  Starting & Ignition Help
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-heading text-[13px] font-bold uppercase tracking-wider text-white">
              Company & Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link to="/about" className="transition-colors hover:text-[#FED600]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition-colors hover:text-[#FED600]">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#FED600]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/signup?role=provider" className="transition-colors hover:text-[#FED600]">
                  Become a Partner
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition-colors hover:text-[#FED600]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-[#FED600]">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-[12px] text-[#7E8594] sm:flex-row">
          <p>© {new Date().getFullYear()} RoadConnect. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Bookings and pricing are confirmed directly between customers and providers via phone or
            WhatsApp.
          </p>
        </div>
      </div>
    </footer>
  );
}
