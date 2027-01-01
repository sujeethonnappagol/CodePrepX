import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { getSiteUrl, usePageSeo } from './seo';
import { BrandLogo } from './BrandLogo';

type Props = {
  kind: 'privacy' | 'terms';
  signedIn?: boolean;
};

const UPDATED_DATE = 'December 19, 2026';

export default function LegalPage({ kind, signedIn = false }: Props) {
  const isPrivacy = kind === 'privacy';
  const backPath = signedIn ? '/student/dashboard' : '/login';
  const backLabel = signedIn ? 'Back to workspace' : 'Back to sign in';
  const siteUrl = getSiteUrl();

  usePageSeo({
    title: isPrivacy ? 'Privacy Policy | CodePrepX' : 'Terms and Conditions | CodePrepX',
    description: isPrivacy
      ? 'Read the CodePrepX Privacy Policy explaining account details, HTTP-only session cookies, offline localStorage progress sync, and support inquiries.'
      : 'Read the CodePrepX Terms and Conditions covering user accounts, acceptable use, educational DSA/SQL materials, and external links.',
    path: isPrivacy ? '/privacy' : '/terms',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: isPrivacy ? 'Privacy Policy' : 'Terms and Conditions',
      url: `${siteUrl}${isPrivacy ? '/privacy' : '/terms'}`,
      isPartOf: { '@type': 'WebSite', name: 'CodePrepX', url: `${siteUrl}/` }
    }
  });

  return (
    <main className="legal-page">
      <div className="legal-shell">
        <header className="legal-header">
          <Link to={backPath} className="legal-back">
            <ArrowLeft size={15} />
            {backLabel}
          </Link>
          <div className="legal-brand">
            <span className="logo">
              <BrandLogo label="CodePrepX" />
            </span>
            <b>
              CodePrep<span className="brand-x">X</span>
            </b>
          </div>
        </header>

        <article className="legal-card">
          <div className="legal-title-row">
            <span className="legal-icon" aria-hidden="true">
              {isPrivacy ? <ShieldCheck size={22} /> : <FileText size={22} />}
            </span>
            <div>
              <span className="eyebrow">LEGAL INFORMATION</span>
              <h1>{isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}</h1>
              <p className="legal-updated">Last updated: {UPDATED_DATE}</p>
            </div>
          </div>

          {isPrivacy ? (
            <div className="legal-sections">
              <section>
                <h2>1. Information we collect</h2>
                <p>
                  When you register or sign in to CodePrepX, we store the account details you provide, including
                  your name, email address, and a salted bcrypt hash of your password. If you choose Google or GitHub
                  sign-in, we receive your name, verified email address, provider ID, and profile avatar URL from that
                  provider.
                </p>
                <p>
                  As you practice, CodePrepX stores your solved and attempted problem statuses, revision flags,
                  bookmarks, personal problem notes, daily solve activity counts, and support or feedback messages you
                  submit.
                </p>
              </section>

              <section>
                <h2>2. How we use your information</h2>
                <ul>
                  <li>Authenticate your account and maintain your session across visits.</li>
                  <li>Save and synchronize your DSA problem progress, bookmarks, notes, and streaks.</li>
                  <li>Display aggregate platform activity and respond to your support or feedback inquiries.</li>
                  <li>Send account login and registration alert emails to the site administrator.</li>
                </ul>
              </section>

              <section>
                <h2>3. Cookies and browser storage</h2>
                <p>
                  CodePrepX uses an HTTP-only session cookie named <code>token</code> to keep you signed in securely,
                  and short-lived HTTP-only cookies during Google or GitHub OAuth verification. Authentication cookies
                  are never exposed to client-side scripts.
                </p>
                <p>
                  Your browser also stores non-sensitive learning state in <code>localStorage</code> (such as completed
                  problem slugs, SQL guide checklist items, and offline progress changes queued for sync when you
                  reconnect).
                </p>
              </section>

              <section>
                <h2>4. Third-party services and external links</h2>
                <p>
                  Problem rows and guides link to external websites such as LeetCode, GeeksforGeeks, HackerRank,
                  GitHub, and YouTube. Those external websites operate independently under their own privacy policies.
                  Email notifications, when enabled by the administrator, are delivered via configured SMTP or Resend
                  mail servers.
                </p>
              </section>

              <section>
                <h2>5. Security and account updates</h2>
                <p>
                  We protect accounts with bcrypt password hashing, server-verified role checks, rate limiting on sign-in
                  endpoints, and HTTP-only cookies. CodePrepX does not sell personal information to third parties. You
                  can update your display name or password anytime from <Link to="/student/profile">Profile and settings</Link>.
                </p>
              </section>

              <section>
                <h2>6. Contact</h2>
                <p>
                  For privacy questions or requests to update or remove your account data, email{' '}
                  <a href="mailto:sujeethonnappagol33@gmail.com">sujeethonnappagol33@gmail.com</a> or send a message
                  through <Link to="/student/contact">Contact &amp; Support</Link>.
                </p>
              </section>
            </div>
          ) : (
            <div className="legal-sections">
              <section>
                <h2>1. Acceptance of terms</h2>
                <p>
                  By accessing or using CodePrepX, you agree to comply with these Terms and Conditions. If you do not
                  agree with these terms, please do not use the application.
                </p>
              </section>

              <section>
                <h2>2. User accounts and responsibilities</h2>
                <ul>
                  <li>You must provide accurate registration details and keep your password confidential.</li>
                  <li>You are responsible for activity performed under your signed-in session.</li>
                  <li>Administrator features are restricted strictly to authorized accounts verified by the server.</li>
                </ul>
              </section>

              <section>
                <h2>3. Acceptable use</h2>
                <p>
                  CodePrepX is provided for personal data structures, algorithms, and SQL interview preparation. You
                  agree not to attempt unauthorized access to admin routes, bypass rate limits, scrape the service,
                  submit abusive messages through support forms, or disrupt database availability.
                </p>
              </section>

              <section>
                <h2>4. Learning content and external platforms</h2>
                <p>
                  Topic outlines, pattern descriptions, SQL examples, and links to external coding platforms (such as
                  LeetCode, GeeksforGeeks, HackerRank, and YouTube) are provided for educational reference only.
                  CodePrepX is not affiliated with or responsible for the content or availability of external sites.
                </p>
              </section>

              <section>
                <h2>5. Service availability and changes</h2>
                <p>
                  We may update catalog problems, sheets, and features or suspend inactive or abusive accounts when
                  necessary to operate the platform reliably. While offline caching helps keep public learning pages
                  accessible, saving account progress requires connectivity to the API.
                </p>
              </section>

              <section>
                <h2>6. Contact</h2>
                <p>
                  Questions about these terms can be sent to{' '}
                  <a href="mailto:sujeethonnappagol33@gmail.com">sujeethonnappagol33@gmail.com</a> or submitted via{' '}
                  <Link to="/student/contact">Contact &amp; Support</Link>.
                </p>
              </section>
            </div>
          )}

          <footer className="legal-card-footer">
            <div className="legal-switch-links">
              <Link to="/privacy" className={isPrivacy ? 'active' : ''}>
                Privacy Policy
              </Link>
              <Link to="/terms" className={!isPrivacy ? 'active' : ''}>
                Terms and Conditions
              </Link>
            </div>
            <Link to={backPath} className="outline-button">
              {backLabel}
            </Link>
          </footer>
        </article>
      </div>
    </main>
  );
}
