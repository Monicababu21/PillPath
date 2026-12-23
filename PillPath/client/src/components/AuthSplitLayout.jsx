import { CheckCircle2, Clock, ShieldCheck } from './Icons.jsx';
import BrandLogo from './BrandLogo.jsx';

export default function AuthSplitLayout({
  leftHeading,
  leftDescription,
  leftCaption,
  kicker,
  title,
  subtitle,
  children,
  footerLink,
}) {
  return (
    <div className="auth-split-page">
      {/* Left Forest-Green Branding Panel */}
      <aside className="auth-brand-panel" aria-label="PillPath overview">
        <div className="auth-brand-top">
          <BrandLogo to="/" variant="light" />
        </div>

        <div className="auth-illustration-stage" aria-hidden="true">
          <div className="auth-floating-badge badge-top">
            <CheckCircle2 size={14} />
            <span>8:00 AM · Taken</span>
          </div>

          <div className="auth-pill-emblem">
            <svg
              viewBox="0 0 180 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="auth-pill-svg"
            >
              <circle
                cx="90"
                cy="90"
                r="76"
                stroke="rgba(250, 247, 242, 0.14)"
                strokeWidth="1.5"
              />
              <circle
                cx="90"
                cy="90"
                r="54"
                fill="rgba(250, 247, 242, 0.06)"
                stroke="rgba(250, 247, 242, 0.18)"
                strokeWidth="1.5"
              />
              <g transform="rotate(-35 90 90)">
                <rect
                  x="66"
                  y="38"
                  width="48"
                  height="104"
                  rx="24"
                  fill="rgba(250, 247, 242, 0.12)"
                  stroke="rgba(250, 247, 242, 0.72)"
                  strokeWidth="2.2"
                />
                <path
                  d="M66 90H114V118C114 131.255 103.255 142 90 142C76.7452 142 66 131.255 66 118V90Z"
                  fill="rgba(216, 228, 220, 0.35)"
                />
                <line
                  x1="66"
                  y1="90"
                  x2="114"
                  y2="90"
                  stroke="rgba(250, 247, 242, 0.72)"
                  strokeWidth="2.2"
                />
                <path
                  d="M78 58C78 52.4772 82.4772 48 88 48"
                  stroke="rgba(250, 247, 242, 0.65)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>

          <div className="auth-floating-badge badge-bottom">
            <Clock size={14} />
            <span>Daily Routine · On Track</span>
          </div>
        </div>

        <div className="auth-brand-copy">
          <h2 className="auth-brand-heading">{leftHeading}</h2>
          <p className="auth-brand-description">{leftDescription}</p>
          <div className="auth-brand-caption">{leftCaption}</div>
        </div>
      </aside>

      {/* Right Warm-Ivory Form Panel */}
      <main className="auth-form-panel">
        <div className="auth-form-wrapper">
          <div className="auth-form-header">
            <div className="auth-form-kicker">{kicker}</div>
            <h1 className="auth-form-title">{title}</h1>
            <p className="auth-form-subtitle">{subtitle}</p>
          </div>

          {children}

          <div className="auth-divider" aria-hidden="true">
            <span>YOUR WELLNESS SPACE</span>
          </div>

          <div className="auth-privacy-note">
            <ShieldCheck size={16} className="auth-privacy-icon" />
            <span>Your account and medicine schedules are private.</span>
          </div>

          <div className="auth-switch-link">{footerLink}</div>

          <p className="auth-bottom-caption">Made for simpler, more organised days.</p>
        </div>
      </main>
    </div>
  );
}
