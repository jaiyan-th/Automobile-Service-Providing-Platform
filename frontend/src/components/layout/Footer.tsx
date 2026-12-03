import { Car } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-brand-blue">
                <Car className="h-4 w-4" />
              </div>
              <span className="font-heading text-lg font-bold text-slate-900">RoadConnect</span>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              Your Journey. Your Ride. Your Roadside Support. Connecting travellers across Tamil
              Nadu with verified local rentals, cabs, and on-site mechanics.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-slate-900">Services</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/explore" className="hover:text-brand-blue">
                  Explore Services
                </Link>
              </li>
              <li>
                <Link to="/rentals" className="hover:text-brand-blue">
                  Car Rentals
                </Link>
              </li>
              <li>
                <Link to="/cabs" className="hover:text-brand-blue">
                  Cab Services
                </Link>
              </li>
              <li>
                <Link to="/roadside-assistance" className="hover:text-brand-blue">
                  Roadside Assistance
                </Link>
              </li>
              <li>
                <Link to="/continue-journey" className="hover:text-brand-blue">
                  Continue Your Journey
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-slate-900">Company</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/about" className="hover:text-brand-blue">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-brand-blue">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-blue">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/signup?role=provider" className="hover:text-brand-blue">
                  Become a Partner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold text-slate-900">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/privacy" className="hover:text-brand-blue">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-brand-blue">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-xs text-slate-400">
              Note: Bookings and pricing are confirmed directly between customers and providers via
              phone or WhatsApp.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} RoadConnect. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
