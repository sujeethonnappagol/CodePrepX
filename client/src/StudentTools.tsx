import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarDays, CheckCircle2, Flame, RotateCcw, Save, ShieldCheck, Target } from 'lucide-react';
import { api } from './api';

type ProblemRef = { title: string; slug: string; difficulty: string; topicId?: { title: string }; patternId?: { title: string } };
type ProgressRef = { _id: string; revisionRequired: boolean; problemId: ProblemRef | null; updatedAt: string };

export function DailyChallenge() {
  const [challenge, setChallenge] = useState<{ date: string; problem: ProblemRef | null } | null>(null);
  useEffect(() => { api.get('/student/challenge').then(r => setChallenge(r.data)).catch(() => setChallenge(null)); }, []);
  if (!challenge?.problem) return <section className="panel student-tool-card"><h2>Daily challenge</h2><p className="muted">Sign in while online to load today’s challenge.</p></section>;
  return <section className="panel student-tool-card"><div className="section-row"><h2><CalendarDays size={18}/> Daily challenge</h2><span className="eyebrow">{challenge.date}</span></div><p className="muted">A focused problem for today. Your solved status syncs to your account.</p><div className="student-tool-problem"><span><b>{challenge.problem.title}</b><small>{challenge.problem.topicId?.title || 'DSA'} · {challenge.problem.patternId?.title || 'Practice'}</small></span><span className={'difficulty '+challenge.problem.difficulty.toLowerCase()}>{challenge.problem.difficulty}</span><Link to={'/problem/'+challenge.problem.slug} className="outline-button">Start</Link></div></section>;
}

export function AchievementCards() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { api.get('/student/dashboard').then(r => setStats(r.data)).catch(() => {}); }, []);
  const solved = stats?.solved || 0, streak = stats?.streak || 0, longest = stats?.longestStreak || 0;
  const awards = [
    { title: 'First solve', detail: 'Solve your first DSA problem', unlocked: solved >= 1, icon: <CheckCircle2/> },
    { title: '10 solved', detail: 'Build a ten problem foundation', unlocked: solved >= 10, icon: <Award/> },
    { title: '3 day streak', detail: 'Practice three days in a row', unlocked: longest >= 3 || streak >= 3, icon: <Flame/> },
    { title: 'Week of practice', detail: 'Reach a seven day streak', unlocked: longest >= 7 || streak >= 7, icon: <ShieldCheck/> },
  ];
  return <section className="panel student-tool-card"><div className="section-row"><h2><Award size={18}/> Achievements</h2><span className="muted">{awards.filter(x => x.unlocked).length}/{awards.length} unlocked</span></div><div className="achievement-grid">{awards.map(x => <article className={'achievement-card '+(x.unlocked?'unlocked':'')} key={x.title}>{x.icon}<span><b>{x.title}</b><small>{x.detail}</small></span></article>)}</div></section>;
}

export function RevisionList() {
  const [items, setItems] = useState<ProgressRef[]>([]), [message, setMessage] = useState('');
  async function load() { const r = await api.get('/student/revision'); setItems(r.data.filter((x: ProgressRef) => x.problemId)); }
  useEffect(() => { load().catch(e => setMessage(e.response?.data?.message || 'Could not load revision list.')); }, []);
  async function remove(item: ProgressRef) { if (!item.problemId) return; try { await api.put('/progress/'+item.problemId.slug,{revisionRequired:false}); await load(); } catch (e: any) { setMessage(e.response?.data?.message || 'Could not update revision list.'); } }
  return <><div className="page-heading"><div><span className="eyebrow">REVIEW AND RETAIN</span><h1>Revision list</h1><p className="muted">Problems you flagged to revisit.</p></div></div>{message&&<p className="form-error">{message}</p>}<section className="panel">{items.length?items.map(item=><div className="problem-row" key={item._id}><RotateCcw size={16}/><Link className="problem-name" to={'/problem/'+item.problemId!.slug}><b>{item.problemId!.title}</b><small>{item.problemId!.topicId?.title||'DSA'} · {item.problemId!.patternId?.title||'Practice'}</small></Link><span className={'difficulty '+item.problemId!.difficulty.toLowerCase()}>{item.problemId!.difficulty}</span><button className="outline-button" onClick={()=>remove(item)}>Remove</button></div>):<div className="empty-state"><Target/><h2>Your revision list is clear</h2><p>Open a problem and choose “Add to revision” to see it here.</p><Link className="outline-button" to="/student/problems">Browse questions</Link></div>}</section></>;
}

export function PatternProgress() {
  const [rows,setRows]=useState<Array<{pattern:string;total:number;solved:number}>>([]);
  useEffect(()=>{api.get('/student/pattern-progress').then(r=>setRows(r.data)).catch(()=>{})},[]);
  return <section className="panel detail-panel pattern-progress-panel"><h2>Pattern-wise progress</h2>{rows.length?rows.map(row=><div className="topic-progress-row" key={row.pattern}><span>{row.pattern}</span><div className="tiny-progress"><i style={{width:(row.total?Math.round(row.solved/row.total*100):0)+'%'}}/></div><b>{row.solved}/{row.total}</b></div>):<p className="muted">Pattern progress will appear as questions are added to the catalog.</p>}</section>;
}

export function StudentProfile() {
  const [profile,setProfile]=useState<any>(null),[name,setName]=useState(''),[currentPassword,setCurrentPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{api.get('/student/profile').then(r=>{setProfile(r.data);setName(r.data.name)}).catch(e=>setError(e.response?.data?.message||'Could not load your profile.'))},[]);
  async function save(e:FormEvent){e.preventDefault();setBusy(true);setError('');setMessage('');try{const r=await api.put('/student/profile',{name,currentPassword,newPassword});setProfile(r.data);setName(r.data.name);setCurrentPassword('');setNewPassword('');setMessage('Profile updated.')}catch(err:any){setError(err.response?.data?.message||'Could not update your profile.')}finally{setBusy(false)}}
  return <><div className="page-heading"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>Profile and settings</h1><p className="muted">Manage your account details and password.</p></div></div><section className="panel profile-settings"><form className="admin-form" onSubmit={save}><label>Display name<input required minLength={3} maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input disabled value={profile?.email||''}/></label><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} placeholder="Required to change password"/></label><label>New password<input type="password" minLength={8} maxLength={128} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}" title="Use 8+ characters with uppercase, lowercase, a number, and a special character." autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Leave blank to keep current password"/></label><div className="form-wide form-actions"><button className="primary-button" disabled={busy}><Save size={15}/>{busy?'Saving...':'Save changes'}</button></div></form>{profile?.createdAt&&<p className="muted">Member since {new Date(profile.createdAt).toLocaleDateString()}</p>}{message&&<p className="success-message">{message}</p>}{error&&<p className="form-error">{error}</p>}</section></>;
}
