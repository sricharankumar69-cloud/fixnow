import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCircle2, Info, Wrench } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';
import type { UserRole } from '@/types/database';

interface NotificationsPopoverProps {
  role: UserRole;
}

export function NotificationsPopover({ role }: NotificationsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const { bookings, technicians } = useDataStore();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const items = (() => {
    if (role === 'customer') {
      return bookings.slice(0, 4).map((b) => ({
        id: `notif-cust-${b.id}`,
        title: `${b.booking_ref}: ${b.service?.name || 'Service Update'}`,
        message: `Current status: ${b.status.replace(/_/g, ' ')}`,
        time: new Date(b.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }));
    }
    if (role === 'technician') {
      const openReqs = bookings.filter((b) => b.status === 'finding_technician' || b.status === 'pending');
      return openReqs.slice(0, 4).map((b) => ({
        id: `notif-tech-${b.id}`,
        title: `New Job Request (${b.booking_ref})`,
        message: `${b.service?.name} • ₹${b.inspection_fee} inspection fee`,
        time: b.preferred_time_slot,
      }));
    }
    const pendingTechs = technicians.filter((t) => t.approval_status === 'pending');
    return pendingTechs.map((t) => ({
      id: `notif-adm-${t.id}`,
      title: `Technician Approval Pending`,
      message: `${t.profile?.full_name || 'Applicant'} submitted credentials`,
      time: `${t.experience_years} yrs exp`,
    }));
  })();

  const unreadCount = items.filter((it) => !readIds.includes(it.id)).length;

  return (
    <div ref={containerRef} className="relative" onKeyDown={event => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        bellRef.current?.focus();
      }
    }}>
      <button
        ref={bellRef}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="icon bell p-2.5 rounded-xl text-slate hover:text-charcoal hover:bg-ivory transition-colors relative cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-electric" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 mt-2 w-80 alert-list bg-white rounded-2xl border border-border shadow-xl overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-ivory/60">
              <span className="text-xs font-bold text-charcoal font-heading">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setReadIds(items.map(item => item.id));
                    bellRef.current?.focus();
                  }}
                  className="text-[11px] font-semibold text-electric hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-border">
              {items.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate">
                  <Info className="w-5 h-5 mx-auto mb-1.5 text-slate/60" />
                  All caught up! No new notifications.
                </div>
              ) : (
                items.map((item) => {
                  const isRead = readIds.includes(item.id);
                  return (
                    <button
                      type="button"
                      aria-pressed={isRead}
                      key={item.id}
                      onClick={() => setReadIds((prev) => [...new Set([...prev, item.id])])}
                      className="notification-row"
                    >
                      <span className="w-7 h-7 rounded-lg bg-electric/10 flex items-center justify-center shrink-0 mt-0.5">
                        {isRead ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-mint" />
                        ) : (
                          <Wrench className="w-3.5 h-3.5 text-electric" />
                        )}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold text-charcoal truncate">{item.title}</span>
                        <span className="block text-slate text-xs mt-0.5 capitalize">{item.message}</span>
                        <span className="text-xs text-slate mt-1 block">{item.time}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
