import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Wrench, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { NAV_ITEMS } from '@/lib/constants';
import { useAuthStore } from '@/stores/authStore';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const getDashboardPath = () => {
    if (!user) return '/auth/login';
    switch (user.role) {
      case 'admin': return '/admin';
      case 'technician': return '/technician';
      default: return '/customer';
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 30 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_1px_3px_rgba(0,0,0,0.08)] border-b border-border/50'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-electric rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className={`text-xl font-extrabold font-heading tracking-tight transition-colors duration-300 ${
                isScrolled ? 'text-midnight' : 'text-white'
              }`}>
                Fix<span className="text-electric">Now</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isScrolled
                      ? 'text-slate hover:text-charcoal hover:bg-midnight/5'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated ? (
                <Button
                  size="sm"
                  onClick={() => navigate(getDashboardPath())}
                  icon={<ChevronRight className="w-4 h-4" />}
                >
                  Dashboard
                </Button>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    className={`text-sm font-medium px-3.5 py-2 rounded-lg transition-all duration-200 ${
                      isScrolled
                        ? 'text-charcoal hover:bg-midnight/5'
                        : 'text-white/90 hover:bg-white/10'
                    }`}
                  >
                    Login
                  </Link>
                  <Button size="sm" onClick={() => navigate('/customer/book')}>
                    Get a Repair
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                isScrolled ? 'text-charcoal hover:bg-midnight/5' : 'text-white hover:bg-white/10'
              }`}
            >
              {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-midnight/60 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 35 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl"
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between px-5 h-16 border-b border-border">
                  <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-electric rounded-lg flex items-center justify-center">
                      <Wrench className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-lg font-extrabold font-heading text-midnight">
                      Fix<span className="text-electric">Now</span>
                    </span>
                  </Link>
                  <button onClick={() => setIsMobileOpen(false)} className="p-2 text-slate hover:text-charcoal rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                  {NAV_ITEMS.map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        to={item.href}
                        className="block px-4 py-3 text-sm font-medium text-charcoal hover:bg-ivory rounded-xl transition-colors"
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <div className="px-4 py-5 border-t border-border space-y-3">
                  {isAuthenticated ? (
                    <Button fullWidth onClick={() => navigate(getDashboardPath())}>
                      Dashboard
                    </Button>
                  ) : (
                    <>
                      <Button fullWidth onClick={() => navigate('/auth/login')}>
                        Login
                      </Button>
                      <Button fullWidth variant="outline" onClick={() => navigate('/customer/book')}>
                        Get a Repair
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
