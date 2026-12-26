import { Link } from 'react-router-dom';
import { MessageCircle, CalendarCheck, MapPin } from 'lucide-react';

const copyrightYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-midnight text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="" width="36" height="36" />
              <span className="text-xl font-extrabold font-heading tracking-tight">
                Fix<span className="text-blue-200">Now</span>
              </span>
            </Link>
            <p className="text-sm text-blue-100 leading-relaxed max-w-xs">
              Connecting you with trusted local repair professionals for your home appliances.
              Fast booking, verified technicians.
            </p>
            <Link className="inline-flex py-2 text-blue-100 hover:text-white" to="/#how-it-works">How it works</Link>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-4">Services</h4>
            <ul className="space-y-2.5">
              {['AC Repair', 'Refrigerator Repair', 'Washing Machine', 'Television Repair', 'Electrical Repairs'].map((service) => (
                <li key={service}>
                  <Link to="/#services" className="text-sm text-blue-100 hover:text-white transition-colors">
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-4">Company</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'About Us', to: '/#about' },
                { label: 'Become a Technician', to: '/auth/register?role=technician' },
                { label: 'Customer Support', to: '/#faq' },
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms & Conditions', to: '/terms' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-blue-100 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-200 mt-0.5 shrink-0" />
                <span className="text-sm text-blue-100">Bengaluru, Karnataka, India</span>
              </li>
              <li className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-blue-200 shrink-0" />
                <Link to="/#faq" className="text-sm text-blue-100 hover:text-white transition-colors">
                  Booking questions
                </Link>
              </li>
              <li className="flex items-center gap-3">
                <CalendarCheck className="w-4 h-4 text-blue-200 shrink-0" />
                <Link to="/customer/bookings" className="text-sm text-blue-100 hover:text-white transition-colors">
                  Get help with a booking
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-blue-100">
            &copy; {copyrightYear} FixNow. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-xs text-blue-100 hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="text-xs text-blue-100 hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
