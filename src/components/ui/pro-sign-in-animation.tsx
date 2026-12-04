import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useTheme } from '@/context/ThemeContext';

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

export function PortalIcon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <use href={`#floo-${name}`} />
    </svg>
  );
}

export interface ProAuthPortalProps {
  mode: 'login' | 'signup';
  title: string;
  subtitle: string;
  children: React.ReactNode;
  hovering?: boolean;
}

export const ProAuthPortal: React.FC<ProAuthPortalProps> = ({
  mode,
  title,
  subtitle,
  children,
  hovering: externalHovering = false,
}) => {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const { resolvedTheme, toggleTheme } = useTheme();
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    let targetX = 0;
    let targetY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const animate = () => {
      px += (targetX - px) * 0.05;
      py += (targetY - py) * 0.05;

      portal.style.setProperty('--tx', `${px * -14}px`);
      portal.style.setProperty('--ty', `${py * -10}px`);

      frame = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove);
    frame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const isHover = hovering || externalHovering;

  return (
    <div ref={portalRef} className={`floo-signin ${isHover ? 'is-hovering' : ''}`}>
      {/* SVG icon definitions */}
      <svg className="floo-defs" aria-hidden="true">
        <symbol id="floo-mail" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z" />
            <path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8" />
          </g>
        </symbol>

        <symbol id="floo-lock" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M8 22H16C18.8284 22 20.2426 22 21.1213 21.1213C22 20.2426 22 18.8284 22 16C22 13.1716 22 11.7574 21.1213 10.8787C20.2426 10 18.8284 10 16 10H8C5.17157 10 3.75736 10 2.87868 10.8787C2 11.7574 2 13.1716 2 16C2 18.8284 2 20.2426 2.87868 21.1213C3.75736 22 5.17157 22 8 22Z" />
            <path d="M12 14V18M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10" />
          </g>
        </symbol>

        <symbol id="floo-eye" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
            <path d="M12 4C7.81811 4 4.97196 6.49956 3.27489 8.70433C2.42496 9.80853 2 10.3606 2 12C2 13.6394 2.42496 14.1915 3.27489 15.2957C4.97196 17.5004 7.81811 20 12 20C16.1819 20 19.028 17.5004 20.7251 15.2957C21.575 14.1915 22 13.6394 22 12C22 10.3606 21.575 9.80853 20.7251 8.70433C19.028 6.49956 16.1819 4 12 4Z" />
            <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" />
          </g>
        </symbol>

        <symbol id="floo-arrow" viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M4 12H20M14 18L20 12L14 6"
          />
        </symbol>
      </svg>

      {/* Background orbital portal */}
      <div className="glow" />

      <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          <linearGradient
            id="floo-arc-gradient"
            gradientUnits="userSpaceOnUse"
            x1="300"
            y1="300"
            x2="1700"
            y2="1700"
          >
            <stop stopColor="#02EEFF" />
            <stop offset=".55" stopColor="#10B981" />
            <stop offset="1" stopColor="#4B64BF" />
          </linearGradient>
        </defs>

        <circle className="wave" cx="1000" cy="1000" r="300" />
        <circle className="wave wave-b" cx="1000" cy="1000" r="300" />

        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;
          const arcStyle = {
            '--duration': `${38 + index * 12}s`,
            animationDelay: `${-index * 7.3}s`,
          } as React.CSSProperties;

          return (
            <React.Fragment key={radius}>
              <circle className="base" cx="1000" cy="1000" r={radius} />
              <circle
                className={`arc ${index % 2 ? 'reverse' : ''}`}
                cx="1000"
                cy="1000"
                r={radius}
                pathLength="100"
                strokeDasharray={`${length} ${100 - length}`}
                style={arcStyle}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* Header */}
      <header className="top">
        <Link to="/" className="shrink-0">
          <BrandLogo size="sm" />
        </Link>

        <div className="flex items-center gap-3">
          <div className="join hidden sm:inline-flex">
            {mode === 'login' ? (
              <>
                New to DukaanOS AI?
                <Link to="/signup">
                  Create account
                  <PortalIcon name="arrow" />
                </Link>
              </>
            ) : (
              <>
                Already registered?
                <Link to="/login">
                  Sign in
                  <PortalIcon name="arrow" />
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-control border border-line bg-surface-card text-ink-secondary hover:text-ink-primary flex items-center justify-center"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Center Auth Card */}
      <main
        className="col"
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-control border border-line bg-surface-secondary p-1 rise">
          <Link
            to="/login"
            className={`rounded-lg py-2 text-center text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-surface-card text-ink-primary shadow-subtle'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className={`rounded-lg py-2 text-center text-xs font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-surface-card text-ink-primary shadow-subtle'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Sign Up (New Shop)
          </Link>
        </div>

        <h1 className="rise">{title}</h1>
        <p className="sub rise">{subtitle}</p>

        {children}
      </main>

      {/* Footer */}
      <footer className="foot">
        <span>DukaanOS AI • Built for Indian Small Businesses</span>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/features">Features</Link>
          <Link to="/demo">Try Kirana Demo</Link>
        </nav>
      </footer>
    </div>
  );
};

// Export default Component alias matching shadcn / 21st.dev snippet convention
export const Component: React.FC = () => (
  <ProAuthPortal mode="login" title="Welcome back." subtitle="Your next business chapter awaits.">
    <div className="space-y-3">
      <div className="field field-active rise">
        <PortalIcon name="mail" className="ic" />
        <input type="email" placeholder="you@shopname.in" aria-label="Email address" />
      </div>
      <div className="field rise">
        <PortalIcon name="lock" className="ic" />
        <input type="password" placeholder="Password" aria-label="Password" />
        <PortalIcon name="eye" className="ic eye" />
      </div>
      <button className="primary rise" type="button">
        Sign in
        <PortalIcon name="arrow" />
      </button>
    </div>
  </ProAuthPortal>
);
