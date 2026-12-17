import { ArrowRight, ShieldCheck } from '../components/Icons.jsx';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const SAMPLE_PREVIEW_DOSES = [
  { name: 'Vitamin D3', dosage: '1000 IU', time: '8:00 AM', badge: 'taken', label: 'Taken' },
  { name: 'Omega-3', dosage: '1000 mg', time: '1:00 PM', badge: 'due-now', label: 'Due Now' },
  { name: 'Magnesium Glycinate', dosage: '200 mg', time: '9:00 PM', badge: 'upcoming', label: 'Upcoming' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <BrandLogo to="/" showTagline />
          <nav className="landing-nav-actions" aria-label="Landing navigation">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Open Dashboard
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <ShieldCheck size={15} />
              <span>Personal Medication Routine Companion</span>
            </div>
            <h1 id="hero-heading" className="hero-title">
              Manage your daily medication routine with clarity.
            </h1>
            <p className="hero-subtitle">
              PillPath keeps your daily schedule organized with a structured timeline, live
              in-app reminder labels, one-click completion logging, and a visual adherence
              calendar.
            </p>
            <div className="hero-cta-group">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="btn btn-primary btn-lg"
              >
                Get Started
                <ArrowRight size={17} />
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              )}
            </div>
          </div>

          <aside className="hero-preview-card" aria-label="Sample routine preview">
            <div className="preview-card-header">
              <div>
                <div className="preview-card-label">Sample Daily Schedule</div>
                <div className="preview-card-title">Today&apos;s Routine</div>
              </div>
              <span className="status-badge taken">In-App View</span>
            </div>

            <div className="preview-dose-list">
              {SAMPLE_PREVIEW_DOSES.map((dose) => (
                <div key={dose.name} className="preview-dose-item">
                  <div className="preview-dose-info">
                    <div className="preview-dose-name">{dose.name}</div>
                    <div className="preview-dose-meta tabular">
                      {dose.dosage} · {dose.time}
                    </div>
                  </div>
                  <span className={`status-badge ${dose.badge}`}>{dose.label}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
