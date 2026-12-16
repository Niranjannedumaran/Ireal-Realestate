import { REVIEWS } from '../data/projects';
import StarRating from './StarRating';

export default function Reviews() {
  return (
    <section id="reviews" className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
      <div className="text-center mb-10 sm:mb-14">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-700 block mb-2">What Our Customers Say</span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif-display font-normal text-stone-900 mb-3">Customer Reviews</h2>
        <div className="inline-flex flex-col sm:flex-row items-center gap-3 mt-4 bg-white border border-stone-200 rounded-2xl px-6 py-4 shadow-sm">
          <div className="text-5xl font-serif-display font-normal text-amber-600">4.5</div>
          <div className="flex flex-col items-center sm:items-start gap-1">
            <StarRating rating={4.5} size="w-5 h-5" />
            <div className="text-sm font-semibold text-stone-700">4.5 / 5 from our customers</div>
            <div className="text-xs text-stone-500">Based on verified buyer feedback</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {REVIEWS.map(r => (
          <div key={r.id} className="content-reveal-item bg-white rounded-3xl p-6 border border-stone-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-1 mb-4">
              <StarRating rating={r.rating} />
              <span className="ml-1 text-xs font-bold text-stone-500">{r.rating}.0</span>
            </div>
            <p className="text-stone-700 text-sm leading-relaxed mb-5">{r.text}</p>
            <div className="flex items-center gap-3 pt-4 border-t border-stone-100">
              <div className={`w-10 h-10 rounded-full ${r.color} flex items-center justify-center font-bold text-sm shrink-0`}>{r.initials}</div>
              <div>
                <div className="text-sm font-bold text-stone-900">{r.name}</div>
                <div className="text-xs text-stone-500">Plot Buyer · {r.project}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
