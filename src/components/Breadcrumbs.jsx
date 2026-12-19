import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {isLast || !item.to ? (
                <span aria-current={isLast ? 'page' : undefined} className="text-stone-700 font-medium">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="hover:text-amber-700 transition-colors">
                  {item.label}
                </Link>
              )}
              {!isLast && <ChevronRight className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
