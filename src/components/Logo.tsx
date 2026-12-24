import { PaintRoller } from 'lucide-react';
import { Link } from 'react-router';

export const Logo = () => (
  <Link to="/" className="inline-flex items-center gap-3">
    <PaintRoller
      size={34}
      aria-hidden
      className="text-brand-700 fill-brand-300 shrink-0"
    />
    <span className="leading-tight font-bold tracking-tight">
      Smart Wall
      <br />
      Paint Visualizer
    </span>
  </Link>
);
