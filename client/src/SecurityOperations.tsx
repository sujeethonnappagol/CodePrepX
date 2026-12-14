import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, Database, Gauge, KeyRound, LockKeyhole, ScanSearch, ShieldCheck } from 'lucide-react';

const topics = [
  {
    number: '01',
    title: 'Where is data stored, and is it encrypted?',
    status: 'Deployment-dependent',
    tone: 'review',
    icon: Database,
    answer: 'The API connects to MongoDB using MONGODB_URI. Production setup in this repository is documented for MongoDB Atlas. The application does not encrypt individual database fields itself. Confirm that encryption at rest is enabled for your Atlas cluster and that the connection uses TLS; those settings belong to the database deployment, not this UI.'
  },
  {
    number: '02',
    title: 'How are authentication and authorization handled?',
    status: 'Implemented in API',
    tone: 'done',
    icon: LockKeyhole,
    answer: 'Passwords are hashed with bcrypt (12 rounds). Sessions use signed JWTs in HTTP-only cookies, with Secure cookies in production. Server middleware verifies the user and role for protected endpoints; student records are queried using the authenticated user ID. Logout increments a session version so existing tokens are rejected.'
  },
  {
    number: '03',
    title: 'Are API keys exposed to the browser?',
    status: 'Keep deployment secrets private',
    tone: 'review',
    icon: KeyRound,
    answer: 'Database credentials, JWT_SECRET, OAuth client secrets, and other server credentials should be set as server environment variables in the hosting secret manager. .env files are ignored by Git. VITE_API_URL is intentionally public: it identifies the API address and is not a credential. Never put secrets in VITE_* variables because they are bundled into browser code.'
  },
  {
    number: '04',
    title: 'Have injection and other vulnerabilities been tested?',
    status: 'No formal audit recorded',
    tone: 'alert',
    icon: ScanSearch,
    answer: 'This app uses MongoDB, so SQL injection is not the database query type in use. The API includes Mongo input sanitization, schema validation, and escaping for user-provided search regexes. These are defensive controls, not proof that the app is vulnerability-free. No independent penetration test or comprehensive security assessment is recorded here.'
  },
  {
    number: '05',
    title: 'What if 1,000 or 10,000 users arrive at once?',
    status: 'Capacity not measured',
    tone: 'alert',
    icon: Gauge,
    answer: 'There is no verified concurrency capacity: this repository contains no load-test results and the deployment blueprint does not configure a tested autoscaling target. At that traffic, response times, connection-pool pressure, rate limits, and database capacity may become bottlenecks. Run representative load tests and scale the API and MongoDB based on measured results before making a capacity promise.'
  },
  {
    number: '06',
    title: 'Are stress tests, backups, and error monitoring in place?',
    status: 'Operational setup required',
    tone: 'alert',
    icon: Activity,
    answer: 'No stress-test report, external error-monitoring integration, or backup/restore verification is included in this repository. The API exposes /api/health and the hosting platform provides deployment logs. Before production use, configure database backups and retention, test a restore, add error and uptime alerts, and document an incident and recovery procedure.'
  }
];

export default function SecurityOperations() {
  return <main className="security-page">
    <header className="security-page-header">
      <Link to="/login" className="security-back"><ArrowLeft size={16}/>Back to CodePrepX</Link>
      <div className="security-title-row"><span className="security-shield"><ShieldCheck size={23}/></span><div><span className="eyebrow">CODEPREPX · TRANSPARENCY</span><h1>Security &amp; operations</h1><p>What is implemented, what depends on deployment settings, and what still needs verification.</p></div></div>
      <div className="security-disclaimer"><b>Scope note</b><span>These answers describe the repository and deployment template. They do not certify a live environment, security audit, backup configuration, or traffic capacity.</span></div>
    </header>
    <section className="security-grid" aria-label="Security and operations answers">
      {topics.map(({ number, title, status, tone, icon: Icon, answer }) => <article className="security-answer" key={number}>
        <div className="security-answer-top"><span className="security-answer-icon"><Icon size={19}/></span><span className={'security-status '+tone}>{status}</span></div>
        <span className="security-number">{number}</span>
        <h2>{title}</h2>
        <p>{answer}</p>
      </article>)}
    </section>
    <footer className="security-footer">Reviewed against the current CodePrepX application and deployment configuration.</footer>
  </main>;
}