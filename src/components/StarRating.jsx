export default function StarRating({ rating, size = 'w-4 h-4' }) {
  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((s) => {
        const fill = Math.max(0, Math.min(1, rating - (s - 1))) * 100;
        return (
          <span key={s} className={`relative inline-block ${size} shrink-0`}>
            <svg
              className={`${size} text-stone-200 fill-current block`}
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
            </svg>
            {fill > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fill}%` }}
                aria-hidden="true"
              >
                <svg
                  className={`${size} text-amber-500 fill-current block`}
                  viewBox="0 0 20 20"
                >
                  <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
