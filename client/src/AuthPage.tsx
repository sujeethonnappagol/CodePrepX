import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Github, LockKeyhole, Mail } from 'lucide-react';
import { api } from './api';
import { setActiveUserId } from './offlineProgress';
import { getSiteUrl, usePageSeo } from './seo';
import { GoogleLogo } from './companyBadges';
import { BrandLogo } from './BrandLogo';

type User = { id: string; name: string; email?: string; role: string };
type Props = { register?: boolean; onUser: (user: User) => void };
type Providers = { google: boolean; github: boolean };

export default function AuthPage({ register = false, onUser }: Props) {
  const { pathname } = useLocation();
  const siteUrl = getSiteUrl();
  const pagePath = pathname === '/' ? '/' : register ? '/register' : '/login';
  usePageSeo({
    title: register ? 'Create Account | CodePrepX' : 'CodePrepX | DSA & SQL Interview Preparation Workspace',
    description: register
      ? 'Create a free CodePrepX account to practice pattern-wise DSA problems, study the SQL Queries in Depth guide, and track daily streaks.'
      : 'CodePrepX (codeprepx.dpdns.org) is a pattern-first DSA and SQL interview preparation platform. Sign in with email, Google, or GitHub to access topics, patterns, and SQL study guides.',
    path: pagePath,
    noindex: false,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: register ? 'Create CodePrepX Account' : 'CodePrepX Sign In',
        url: `${siteUrl}${pagePath}`,
        isPartOf: { '@type': 'WebSite', name: 'CodePrepX', url: `${siteUrl}/` }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is CodePrepX?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'CodePrepX (codeprepx.dpdns.org) is a pattern-first Data Structures, Algorithms, and SQL interview preparation platform with curated topics, Easy-Medium-Hard progression, a SQL Queries in Depth guide, bookmarks, personal notes, and streak tracking.'
            }
          },
          {
            '@type': 'Question',
            name: 'How do I access CodePrepX DSA sheets and SQL guides?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sign in or create a free CodePrepX account using email, Google, or GitHub at codeprepx.dpdns.org/login or codeprepx.dpdns.org/register.'
            }
          }
        ]
      }
    ]
  });
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [providers, setProviders] = useState<Providers>({ google: false, github: false });
  const [providersUnreachable, setProvidersUnreachable] = useState(false);

  useEffect(() => {
    api.get('/auth/providers')
      .then(({ data }) => { setProviders(data); setProvidersUnreachable(false); })
      .catch(() => { setProvidersUnreachable(true); });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice('');
    if (register && password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${register ? 'register' : 'login'}`, { name, email, password, confirmPassword: confirm, remember });
      onUser(data.user); setActiveUserId(data.user.id);
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true });
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (typeof window !== 'undefined' && window.location.hostname.endsWith('.workers.dev')) {
        setError('CodePrepX has moved to codeprepx.dpdns.org. Redirecting...');
        window.location.replace(`https://codeprepx.dpdns.org${window.location.pathname}${window.location.search}${window.location.hash}`);
      } else {
        setError('Could not connect to CodePrepX. Please try again.');
      }
    }
    finally { setBusy(false); }
  }

  return <main className="auth-screen">
    <section className="auth-layout" aria-label={register ? 'Create a CodePrepX account' : 'Sign in to CodePrepX'}>
      <aside className="auth-story">
        <Link to="/" className="auth-brand"><span className="auth-brand-icon"><BrandLogo/></span><strong>CodePrep<span>X</span><small>SINCE 2026</small></strong></Link>
        <div className="auth-pitch"><span className="auth-kicker">DSA INTERVIEW WORKSPACE</span><h1>{register ? <>Structured DSA<br/>practice <em>by pattern.</em></> : <>Sign in to your<br/>DSA <em>workspace.</em></>}</h1><p>Organize interview prep by topic and pattern, track solved problems, and keep notes per question.</p></div>
        <div className="auth-highlights"><span><Check size={15}/> Learn by pattern</span><span><Check size={15}/> Track your progress</span><span><Check size={15}/> Pick up anytime</span></div>
      </aside>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="auth-kicker">{register ? 'START LEARNING' : 'WELCOME BACK'}</span>
          <h2>{register ? 'Create your account' : 'Sign in'}</h2>
          <p className="auth-subtitle">{register ? 'Create an account to save solved problems and notes.' : 'Continue where you left off in your learning sheet.'}</p>
          <div className="auth-socials">
            <a className="auth-social auth-google" href={providers.google ? `${api.defaults.baseURL}/auth/google` : undefined} aria-disabled={!providers.google} onClick={e => { if (!providers.google) { e.preventDefault(); setNotice(providersUnreachable ? 'Cannot reach the CodePrepX API server. Deploy the backend and set VITE_API_URL before using Google sign-in.' : 'Google sign-in is not configured on this server yet.'); } }}><GoogleLogo className="google-g"/><b>Google</b></a>
            <a className={'auth-social auth-github' + (!providers.github ? ' unavailable' : '')} href={providers.github ? `${api.defaults.baseURL}/auth/github` : undefined} aria-disabled={!providers.github} onClick={e => { if (!providers.github) { e.preventDefault(); setNotice(providersUnreachable ? 'Cannot reach the CodePrepX API server. Deploy the backend and set VITE_API_URL before using GitHub sign-in.' : 'GitHub sign-in is not configured on this server yet.'); } }}><Github size={18} fill="currentColor"/><b>GitHub</b></a>
          </div>
          <div className="auth-divider"><span>or continue with email</span></div>
          <form className="auth-form" onSubmit={submit}>
            {register && <label>Name<span className="auth-input"><input autoComplete="name" required minLength={3} maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Your name"/></span></label>}
            <label>Email<span className="auth-input"><Mail size={17}/><input autoComplete="email" required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></span></label>
            <label>Password<span className="auth-input"><LockKeyhole size={17}/><input autoComplete={register ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} pattern={register ? "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}" : undefined} title={register ? "Use 8+ characters with uppercase, lowercase, a number, and a special character." : undefined} type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters"/><button className="auth-show-password" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span></label>
            {register && <label>Confirm password<span className="auth-input"><LockKeyhole size={17}/><input autoComplete="new-password" required minLength={8} maxLength={128} type={showPassword ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Enter password again"/></span></label>}
            {!register && <div className="auth-options"><label className="auth-remember"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Remember me</label><button type="button" className="auth-forgot" onClick={() => setNotice('Password reset is not available yet. If you signed up with Google, continue with Google.')}>Forgot password?</button></div>}
            {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="auth-notice" role="status">{notice}</p>}
            <button className="auth-submit" disabled={busy}>{busy ? (register ? 'Creating account…' : 'Signing in…') : <>{register ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></>}</button>
          </form>
          <p className="auth-switch">{register ? 'Already have an account?' : 'New to CodePrepX?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create one'}</Link></p>
          <div className="auth-legal-links"><Link to="/privacy">Privacy Policy</Link><span aria-hidden="true">|</span><Link to="/terms">Terms &amp; Conditions</Link></div>

        </div>
      </section>
    </section>
  </main>;
}
