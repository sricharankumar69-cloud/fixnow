import { useCurrentTechnician } from './useCurrentTechnician';
import { Star, ShieldCheck } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function TechnicianReviewsPage() {
  const { reviews } = useDataStore();
  const currentTech = useCurrentTechnician();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Customer Ratings & Reviews
        </h1>
        <p className="text-sm text-slate mt-1">
          Feedback and performance scores from customers you have served.
        </p>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-border flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <span className="text-4xl font-extrabold text-charcoal font-heading font-mono">
            {currentTech?.rating_avg ?? '—'}
          </span>
          <div className="flex items-center gap-1 justify-center sm:justify-start my-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-5 h-5 text-warning fill-warning" />
            ))}
          </div>
          <span className="text-xs text-slate">
            Based on {currentTech?.total_reviews ?? 0} customer reviews
          </span>
        </div>

        <div className="text-xs text-slate space-y-1.5 border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-8">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Punctuality: 98% on-time arrival</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Problem Resolution: 99% first-visit fix</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Honest Estimates: Certified 100% transparent</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {reviews.filter(review => review.technician_id === currentTech?.id).map((rev) => (
          <div key={rev.id} className="p-5 rounded-2xl bg-white border border-border space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= rev.rating ? 'text-warning fill-warning' : 'text-border'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate">
                {new Date(rev.created_at).toLocaleDateString()}
              </span>
            </div>
            <p className="text-xs text-charcoal">{rev.comment}</p>
            <span className="text-[11px] text-slate block">
              Customer: {rev.customer?.full_name || 'Verified Customer'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
