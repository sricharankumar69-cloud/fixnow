import { Star, MessageSquare } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function ReviewsPage() {
  const { reviews } = useDataStore();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          My Reviews & Feedback
        </h1>
        <p className="text-sm text-slate mt-1">
          Ratings and testimonials you've provided for FixNow technicians.
        </p>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-border text-slate text-sm">
            You haven't submitted any reviews yet. Complete a repair to review your technician!
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-3xl bg-white border border-border space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= rev.rating ? 'text-warning fill-warning' : 'text-border'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-slate">
                  {new Date(rev.created_at).toLocaleDateString()}
                </span>
              </div>

              <p className="text-xs text-charcoal leading-relaxed">{rev.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
