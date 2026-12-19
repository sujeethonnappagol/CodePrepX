type CompanySpec = {
  id: string;
  name: string;
  render: () => JSX.Element;
};

export function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6.01-2.19-7-5.15H.98v3.14C3.01 21.2 7.19 24 12 24z" />
      <path fill="#FBBC05" d="M5 14.02c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.16H.98A11.98 11.98 0 0 0 0 11.66c0 1.94.46 3.77 1.28 5.5L5 14.02z" />
      <path fill="#EA4335" d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.01 2.8 1.28 6.84L5 9.98c.99-2.96 3.75-5.23 7-5.23z" />
    </svg>
  );
}

const COMPANIES: CompanySpec[] = [
  {
    id: 'google',
    name: 'Google',
    render: () => <GoogleLogo />
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="8.5" height="8.5" fill="#F25022" />
        <rect x="12.5" y="3" width="8.5" height="8.5" fill="#7FBA00" />
        <rect x="3" y="12.5" width="8.5" height="8.5" fill="#00A4EF" />
        <rect x="12.5" y="12.5" width="8.5" height="8.5" fill="#FFB900" />
      </svg>
    )
  },
  {
    id: 'amazon',
    name: 'Amazon',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#FF6A00" />
        <path fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" d="M5.5 13.5c3.8 3 8.8 3 12.6.2" />
        <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15.8 11.7l2.7.7-.7 2.7" />
      </svg>
    )
  },
  {
    id: 'paypal',
    name: 'PayPal',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#003087" d="M7.5 18.5H5.2l1.8-11h4.9c2.5 0 4 1.2 3.6 3.6-.4 2.5-2.3 3.8-4.9 3.8H8.6l-.6 3.6z" />
        <path fill="#009CDE" d="M10.4 20.2H8.2l1.6-9.4h4.3c2.2 0 3.6 1 3.2 3.2-.4 2.2-2.1 3.4-4.4 3.4h-1.9l-.6 2.8z" />
      </svg>
    )
  },
  {
    id: 'oracle',
    name: 'Oracle',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="7" width="18" height="10" rx="5" fill="none" stroke="#EA4B35" strokeWidth="2.7" />
      </svg>
    )
  },
  {
    id: 'uber',
    name: 'Uber',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#111111" />
        <text x="12" y="14.8" textAnchor="middle" fill="#fff" fontSize="7.4" fontWeight="700" fontFamily="Arial, sans-serif">Uber</text>
      </svg>
    )
  },
  {
    id: 'adobe',
    name: 'Adobe',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="#FA0F00" />
        <path fill="#fff" d="M14 5.5h4.2v13L14 5.5zM10 5.5H5.8v13L10 5.5zM12 10.4l2.7 8.1h-1.9l-.8-2.3h-2l2-5.8z" />
      </svg>
    )
  },
  {
    id: 'meta',
    name: 'Meta',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="none" stroke="#0081FB" strokeWidth="2.2" strokeLinecap="round" d="M4.2 14.8c0-3 1.7-6.3 3.7-6.3 2.1 0 3.7 3.7 4.1 4.5.4-.8 2-4.5 4.1-4.5 2 0 3.7 3.3 3.7 6.3 0 1.8-1 2.7-2.2 2.7-1.7 0-3-2-5.6-5.7-2.6 3.7-3.9 5.7-5.6 5.7-1.2 0-2.2-.9-2.2-2.7z" />
      </svg>
    )
  },
  {
    id: 'apple',
    name: 'Apple',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#111" d="M15.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.6 2 1 0 1.4-.7 2.7-.7s1.6.7 2.7.6c1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.2-.8-2.2-3zM13.4 6.3c.6-.7 1-1.7.9-2.7-.8 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
      </svg>
    )
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#F7D02C" />
        <path fill="#1C5AC4" d="M14.1 6.5c-1.7 0-2.8 1-3.1 2.6l-.3 1.4H9l-.4 2.1h1.7l-1 5.4h2.5l1-5.4h2l.4-2.1h-2l.2-1c.2-.8.6-1.1 1.3-1.1.4 0 .7.1 1 .2l.5-1.9c-.6-.2-1.3-.2-2.1-.2z" />
      </svg>
    )
  },
  {
    id: 'goldman-sachs',
    name: 'Goldman Sachs',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <text x="12" y="15.8" textAnchor="middle" fill="#111" fontSize="11" fontWeight="800" fontFamily="Georgia, serif">GS</text>
      </svg>
    )
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#FC8019" />
        <path fill="#fff" d="M12 5.2c-2.8 0-5 2.2-5 4.9 0 3.3 4.3 7.9 4.7 8.3.2.2.5.2.7 0 .4-.4 4.6-5 4.6-8.3 0-2.7-2.2-4.9-5-4.9zm0 6.9c-1.1 0-1.9-.9-1.9-1.9s.9-1.9 1.9-1.9 1.9.9 1.9 1.9-.8 1.9-1.9 1.9z" />
      </svg>
    )
  },
  {
    id: 'bloomberg',
    name: 'Bloomberg',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#111111" />
        <text x="12" y="16" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800" fontFamily="Arial, sans-serif">B</text>
      </svg>
    )
  },
  {
    id: 'morgan-stanley',
    name: 'Morgan Stanley',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#0D2B4E" />
        <text x="12" y="11" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700" fontFamily="Arial, sans-serif">Morgan</text>
        <text x="12" y="16.5" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700" fontFamily="Arial, sans-serif">Stanley</text>
      </svg>
    )
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#5F259F" />
        <text x="12" y="15.8" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800" fontFamily="Arial, sans-serif">Pe</text>
      </svg>
    )
  },
  {
    id: 'atlassian',
    name: 'Atlassian',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#2684FF" d="M8.7 11.7c-.4-.5-1.1-.4-1.4.2L4.2 18c-.2.5.1 1 .7 1h4.6c.4 0 .8-.2 1-.6.9-2 .4-4.9-1.8-6.7z" />
        <path fill="#0052CC" d="M12.7 5.2c-1.5 2.4-1.7 5.4-.5 8.1l2.4 5c.2.4.6.7 1 .7h4.2c.6 0 .9-.6.7-1.1l-6.4-12.7c-.3-.6-1.1-.6-1.4 0z" />
      </svg>
    )
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#00A1E0" />
        <text x="12" y="16" textAnchor="middle" fill="#fff" fontSize="12.5" fontWeight="800" fontFamily="Arial, sans-serif">S</text>
      </svg>
    )
  },
  {
    id: 'paytm',
    name: 'Paytm',
    render: () => (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#002E6E" />
        <circle cx="12" cy="12" r="7.4" fill="#fff" />
        <text x="12" y="13.8" textAnchor="middle" fill="#00B9F1" fontSize="5" fontWeight="800" fontFamily="Arial, sans-serif">Paytm</text>
      </svg>
    )
  }
];

function hashString(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveCompanies(slug: string, rowIndex: number, provided?: string[]): CompanySpec[] {
  if (Array.isArray(provided) && provided.length > 0) {
    const matched: CompanySpec[] = [];
    const seen = new Set<string>();
    for (const raw of provided) {
      const normalized = String(raw || '').trim().toLowerCase();
      const found = COMPANIES.find(c => c.id === normalized || c.name.toLowerCase() === normalized);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        matched.push(found);
      }
    }
    if (matched.length > 0) return matched;
  }

  const total = COMPANIES.length;
  const seed = hashString(slug || `q-${rowIndex}`);
  const count = seed % 3 === 0 ? 4 : 3;
  // Offset start by rowIndex * 5 so adjacent rows never start with the same company.
  const start = (seed + rowIndex * 5) % total;
  const step = 1 + ((seed >>> 5) % 4) + (rowIndex % 2);
  const picked: CompanySpec[] = [];
  const used = new Set<string>();

  for (let offset = 0; picked.length < count && offset < total * 2; offset++) {
    const candidate = COMPANIES[(start + offset * step) % total];
    if (!used.has(candidate.id)) {
      used.add(candidate.id);
      picked.push(candidate);
    }
  }
  return picked;
}

export function CompanyBadges({ slug, index, companies }: { slug: string; index: number; companies?: string[] }) {
  const list = resolveCompanies(slug, index, companies);
  const visible = list.slice(0, 3);
  const extra = list.slice(3);

  return (
    <div className="problem-sources" aria-label={`Asked at ${list.map(c => c.name).join(', ')}`}>
      {visible.map(company => (
        <span
          key={company.id}
          className="source-logo"
          data-company={company.name}
          title={company.name}
          aria-label={company.name}
        >
          {company.render()}
        </span>
      ))}
      {extra.length > 0 && (
        <span
          className="source-more"
          data-company={extra.map(c => c.name).join(', ')}
          title={extra.map(c => c.name).join(', ')}
          aria-label={`Also asked at ${extra.map(c => c.name).join(', ')}`}
        >
          +{extra.length}
        </span>
      )}
    </div>
  );
}
