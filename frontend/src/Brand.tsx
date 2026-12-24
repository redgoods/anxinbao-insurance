interface BrandProps {
  subtitle?: string;
  href?: string;
}

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={`brand-mark ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20.5" stroke="currentColor" strokeOpacity=".35" strokeWidth=".9" />
        <path
          d="M22 1.5A20.5 20.5 0 0 1 42.5 22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M22 12.4l7.6 4.4v9.6L22 30.8l-7.6-4.4v-9.6l7.6-4.4z"
          stroke="currentColor"
          strokeOpacity=".85"
          strokeWidth="1.1"
        />
        <circle cx="22" cy="22" r="1.9" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Brand({ subtitle = '保险优选平台', href }: BrandProps) {
  const content = (
    <>
      <BrandMark className="brand__mark" />
      <span className="brand__text">
        <strong>安心保</strong>
        <small>{subtitle}</small>
      </span>
    </>
  );
  if (href) {
    return (
      <a className="brand" href={href} aria-label="安心保首页">
        {content}
      </a>
    );
  }
  return <div className="brand">{content}</div>;
}

export function Emblem() {
  return (
    <div className="emblem" aria-hidden="true">
      <svg className="emblem__svg" viewBox="0 0 420 420" fill="none">
        <defs>
          <linearGradient id="emblem-arc" x1="40" y1="40" x2="380" y2="380">
            <stop offset="0%" stopColor="#D8B27B" stopOpacity=".95" />
            <stop offset="100%" stopColor="#D8B27B" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <circle cx="210" cy="210" r="188" stroke="rgba(242,237,226,.08)" />
        <circle cx="210" cy="210" r="150" stroke="rgba(242,237,226,.12)" strokeDasharray="1 9" />
        <circle cx="210" cy="210" r="108" stroke="rgba(242,237,226,.16)" />
        <g className="emblem__ring">
          <circle
            cx="210"
            cy="210"
            r="188"
            stroke="url(#emblem-arc)"
            strokeWidth="1.2"
            strokeDasharray="220 960"
            strokeLinecap="round"
          />
        </g>
        <g className="emblem__ring emblem__ring--reverse">
          <circle
            cx="210"
            cy="210"
            r="150"
            stroke="rgba(242,237,226,.45)"
            strokeWidth="1"
            strokeDasharray="40 400"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M210 118l64 37v74l-64 37-64-37v-74l64-37z"
          stroke="rgba(242,237,226,.5)"
          strokeWidth="1.1"
        />
        <path
          d="M210 138l48 28v55.6l-48 28-48-28V166l48-28z"
          stroke="rgba(242,237,226,.22)"
          strokeWidth="1"
        />
        <path d="M210 60v300M60 210h300" stroke="rgba(242,237,226,.07)" />
      </svg>
      <div className="emblem__core">
        <span>安</span>
        <em>ANXINBAO</em>
      </div>
    </div>
  );
}

export function Seal({ className = '' }: { className?: string }) {
  return (
    <span className={`seal ${className}`.trim()} aria-hidden="true">
      <b>安心</b>
      <b>之选</b>
    </span>
  );
}
