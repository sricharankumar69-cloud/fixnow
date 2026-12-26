import { useState } from 'react';
import { HelpCircle, Send, CheckCircle2, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function CustomerSupportPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Customer Support
        </h1>
        <p className="text-sm text-slate mt-1">
          Need help with an ongoing booking, estimate dispute, or warranty claim?
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-white border border-border space-y-2">
          <Phone className="w-5 h-5 text-electric" />
          <h3 className="font-bold text-sm text-charcoal">Helpline Support</h3>
          <p className="text-xs text-slate">+91 123 456 7890</p>
          <span className="text-xs text-success font-semibold block">9 AM - 9 PM Everyday</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border space-y-2">
          <Mail className="w-5 h-5 text-electric" />
          <h3 className="font-bold text-sm text-charcoal">Email Support</h3>
          <p className="text-xs text-slate">support@fixnow.in</p>
          <span className="text-[10px] text-slate block">Response within 2 hours</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border space-y-2">
          <HelpCircle className="w-5 h-5 text-electric" />
          <h3 className="font-bold text-sm text-charcoal">Warranty Claims</h3>
          <p className="text-xs text-slate">claims@fixnow.in</p>
          <span className="text-xs text-success font-semibold block">30-day coverage</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border">
        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
            <h3 className="font-bold text-lg text-charcoal">Message Dispatched</h3>
            <p className="text-xs text-slate">
              Our priority support executive has received your ticket and will respond within 30 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-bold text-base text-charcoal font-heading">Raise a Ticket</h3>
            <div>
              <label htmlFor="ticket-subject" className="block text-xs font-semibold text-charcoal mb-1">Subject</label>
              <input
                id="ticket-subject"
                type="text"
                placeholder="e.g. Question about booking FXN-20491"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full p-3 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
                required
              />
            </div>

            <div>
              <label htmlFor="ticket-message" className="block text-xs font-semibold text-charcoal mb-1">Detailed Message</label>
              <textarea
                id="ticket-message"
                rows={4}
                placeholder="Describe your issue or concern..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
                required
              />
            </div>

            <Button type="submit" size="md" icon={<Send className="w-4 h-4" />}>
              Send Support Message
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
