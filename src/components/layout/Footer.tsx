import { Link } from 'react-router-dom';
import { Wrench, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-midnight text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-electric rounded-lg flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold font-heading tracking-tight">
                Fix<span className="text-electric">Now</span>
              </span>
            </Link>
            <p className="text-sm text-slate leading-relaxed max-w-xs">
              Connecting you with trusted local repair professionals for your home appliances.
              Fast booking, verified technicians.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {['twitter', 'facebook', 'instagram', 'linkedin'].map((social) => (
                <a
                  key={social}
                  href={`#${social}`}
                  className="w-9 h-9 rounded-lg bg-white/8 hover:bg-electric/80 flex items-center justify-center transition-colors duration-200"
                  aria-label={social}
                >
                  <span className="text-xs font-bold uppercase">{social[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-4">Services</h4>
            <ul className="space-y-2.5">
              {['AC Repair', 'Refrigerator Repair', 'Washing Machine', 'Television Repair', 'Electrical Repairs'].map((service) => (
                <li key={service}>
                  <Link to="/#services" className="text-sm text-slate hover:text-white transition-colors">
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
                  <Link to={link.to} className="text-sm text-slate hover:text-white transition-colors">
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
                <MapPin className="w-4 h-4 text-electric mt-0.5 shrink-0" />
                <span className="text-sm text-slate">Bengaluru, Karnataka, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-electric shrink-0" />
                <a href="mailto:support@fixnow.in" className="text-sm text-slate hover:text-white transition-colors">
                  support@fixnow.in
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-electric shrink-0" />
                <a href="tel:+911234567890" className="text-sm text-slate hover:text-white transition-colors">
                  +91 123 456 7890
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate">
            &copy; {new Date().getFullYear()} FixNow. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-xs text-slate hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="text-xs text-slate hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
