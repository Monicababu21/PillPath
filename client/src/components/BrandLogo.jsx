import { Pill } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', showTagline = false }) {
  return (
    <Link to={to} className="brand-mark" aria-label="PillPath home">
      <span className="brand-icon">
        <Pill size={19} strokeWidth={2.2} />
      </span>
      <span className="brand-text">
        <span className="brand-name">PillPath</span>
        {showTagline && (
          <span className="brand-tagline">Medication Routine Companion</span>
        )}
      </span>
    </Link>
  );
}
