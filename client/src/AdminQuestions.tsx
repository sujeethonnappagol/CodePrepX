import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Pencil, Plus, Save, Search, Trash2 } from 'lucide-react';
import { api } from './api';

type Row = Record<string, any>;
const emptyQuestion: Row = { title: '', slug: '', difficulty: 'Easy', problemStatement: '', topicId: '', patternId: '', isPublished: true, constraintsText: '', examplesText: '', hintsText: '', bruteForceExplanation: '', optimizedExplanation: '', timeComplexity: '', spaceComplexity: '', pythonSolution: '', javaSolution: '', cppSolution: '', javascriptSolution: '', leetcodeUrl: '', githubUrl: '', youtubeUrl: '', geeksforgeeksUrl: '' };

export default function AdminQuestions() {
  const [topics, setTopics] = useState<Row[]>([]);
  const [patterns, setPatterns] = useState<Row[]>([]);
  const [topicQuestions, setTopicQuestions] = useState<Row[]>([]);
  const [questions, setQuestions] = useState<Row[]>([]);
  const [topicId, setTopicId] = useState('');
  const [patternId, setPatternId] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<Row>({ ...emptyQuestion });
  const [editing, setEditing] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [message, setMessage] = useState('');

  const selectedTopic = topics.find(topic => topic._id === topicId);
  const selectedPattern = patterns.find(pattern => pattern._id === patternId);
  const matchingPatterns = patterns.filter(pattern => (pattern.topicId?._id || pattern.topicId) === topicId);

  function referenceId(value: any) {
    return String(value?._id || value || '');
  }

  async function fetchTopicQuestions(selectedTopicId: string) {
    const pageSize = 100;
    const firstPage = await api.get('/admin/problems', { params: { topicId: selectedTopicId, page: 1, limit: pageSize } });
    const firstItems: Row[] = Array.isArray(firstPage.data) ? firstPage.data : firstPage.data.items || [];
    const total = Number(firstPage.data?.total) || firstItems.length;
    const allItems = [...firstItems];
    const pageCount = Math.ceil(total / pageSize);
    for (let page = 2; page <= pageCount; page++) {
      const response = await api.get('/admin/problems', { params: { topicId: selectedTopicId, page, limit: pageSize } });
      const items: Row[] = Array.isArray(response.data) ? response.data : response.data.items || [];
      allItems.push(...items);
      if (items.length < pageSize) break;
    }
    return allItems.filter(question => referenceId(question.topicId) === selectedTopicId);
  }

  function applyTopicCounts(topicRows: Row[], selectedTopicId: string) {
    setTopics(current => current.map(topic => topic._id === selectedTopicId ? { ...topic, questionCount: topicRows.length } : topic));
    setPatterns(current => current.map(pattern => referenceId(pattern.topicId) === selectedTopicId
      ? { ...pattern, questionCount: topicRows.filter(question => referenceId(question.topicId) === selectedTopicId && referenceId(question.patternId) === pattern._id).length }
      : pattern));
  }

  function questionsForPattern(topicRows: Row[], selectedTopicId: string, selectedPatternId: string, searchText = '') {
    const normalizedSearch = searchText.trim().toLowerCase();
    return topicRows.filter(question => referenceId(question.topicId) === selectedTopicId
      && referenceId(question.patternId) === selectedPatternId
      && String(question.title || '').toLowerCase().includes(normalizedSearch));
  }

  async function refreshSelectedTopic() {
    if (!topicId) return;
    const topicRows = await fetchTopicQuestions(topicId);
    setTopicQuestions(topicRows);
    applyTopicCounts(topicRows, topicId);
    setQuestions(questionsForPattern(topicRows, topicId, patternId, search));
  }

  useEffect(() => {
    Promise.all([api.get('/admin/topics'), api.get('/admin/patterns')])
      .then(([topicResponse, patternResponse]) => {
        setTopics(topicResponse.data);
        setPatterns(patternResponse.data);
      })
      .catch(error => setMessage(error.response?.data?.message || 'Could not load topics.'));
  }, []);

  async function openTopic(topic: Row) {
    setTopicId(topic._id);
    setPatternId('');
    setQuestions([]);
    setSearch('');
    setFormOpen(false);
    setEditing(null);
    setMessage('');
    try {
      const topicRows = await fetchTopicQuestions(topic._id);
      setTopicQuestions(topicRows);
      applyTopicCounts(topicRows, topic._id);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not load this topic’s subtopic counts.');
    }
  }

  async function openPattern(pattern: Row) {
    setPatternId(pattern._id);
    setSearch('');
    setFormOpen(false);
    setEditing(null);
    setMessage('');
    setLoadingQuestions(true);
    try {
      const topicRows = await fetchTopicQuestions(topicId);
      setTopicQuestions(topicRows);
      applyTopicCounts(topicRows, topicId);
      setQuestions(questionsForPattern(topicRows, topicId, pattern._id));
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not load questions for this subtopic.');
    } finally {
      setLoadingQuestions(false);
    }
  }

  async function loadQuestions(searchText = search) {
    if (!topicId || !patternId) return;
    setQuestions(questionsForPattern(topicQuestions, topicId, patternId, searchText));
  }

  function change(key: string, value: any) {
    setForm((current: Row) => ({ ...current, [key]: value }));
  }

  function startNewQuestion() {
    setEditing(null);
    setForm({ ...emptyQuestion, topicId, patternId });
    setFormOpen(true);
    setMessage('');
  }

  function editQuestion(question: Row) {
    setEditing(question._id);
    setForm({
      ...emptyQuestion,
      ...question,
      topicId: question.topicId?._id || question.topicId || topicId,
      patternId: question.patternId?._id || question.patternId || '',
      constraintsText: (question.constraints || []).join('\n'),
      examplesText: question.examples?.length ? JSON.stringify(question.examples, null, 2) : '',
      hintsText: (question.hints || []).join('\n'),
      pythonSolution: question.solutions?.python || '',
      javaSolution: question.solutions?.java || '',
      cppSolution: question.solutions?.cpp || '',
      javascriptSolution: question.solutions?.javascript || '',
      leetcodeUrl: question.externalLinks?.leetcode || '',
      githubUrl: question.externalLinks?.github || '',
      youtubeUrl: question.externalLinks?.youtube || '',
      geeksforgeeksUrl: question.externalLinks?.geeksforgeeks || ''
    });
    setFormOpen(true);
    setMessage('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        difficulty: form.difficulty,
        problemStatement: form.problemStatement,
        topicId: form.topicId || topicId,
        patternId: form.patternId,
        isPublished: form.isPublished,
        constraints: form.constraintsText.split('\n').map((value: string) => value.trim()).filter(Boolean),
        examples: form.examplesText ? JSON.parse(form.examplesText) : [],
        hints: form.hintsText.split('\n').map((value: string) => value.trim()).filter(Boolean),
        bruteForceExplanation: form.bruteForceExplanation,
        optimizedExplanation: form.optimizedExplanation,
        timeComplexity: form.timeComplexity,
        spaceComplexity: form.spaceComplexity,
        solutions: { python: form.pythonSolution, java: form.javaSolution, cpp: form.cppSolution, javascript: form.javascriptSolution },
        externalLinks: { leetcode: form.leetcodeUrl, github: form.githubUrl, youtube: form.youtubeUrl, geeksforgeeks: form.geeksforgeeksUrl }
      };
      if (editing) await api.put(`/problems/${editing}`, payload);
      else await api.post('/problems', payload);
      setFormOpen(false);
      setEditing(null);
      setForm({ ...emptyQuestion, topicId });
      setMessage('Question saved.');
      await refreshSelectedTopic();
    } catch (error: any) {
      setMessage(error.response?.data?.message || error.message || 'Could not save this question. Check the examples JSON and required fields.');
    } finally {
      setBusy(false);
    }
  }

  async function removeQuestion(question: Row) {
    if (!window.confirm(`Delete ${question.title}?`)) return;
    try {
      await api.delete(`/problems/${question._id}`);
      setMessage('Question deleted.');
      await refreshSelectedTopic();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not delete this question.');
    }
  }

  function backToTopics() {
    setTopicId('');
    setPatternId('');
    setTopicQuestions([]);
    setQuestions([]);
    setSearch('');
    setFormOpen(false);
    setEditing(null);
    setMessage('');
  }

  function backToPatterns() {
    setPatternId('');
    setQuestions([]);
    setSearch('');
    setFormOpen(false);
    setEditing(null);
    setMessage('');
  }

  return <section className="panel admin-manager topic-question-manager">
    <div className="admin-manager-head">
      <div>
        <span className="eyebrow">QUESTION LIBRARY</span>
        <h2>{selectedPattern?.title || selectedTopic?.title || 'Questions by topic'}</h2>
        <p className="muted">{selectedPattern ? `${selectedPattern.questionCount || 0} questions in this subtopic` : selectedTopic ? `${matchingPatterns.length} subtopics. Choose one to manage its questions.` : 'Choose a topic to browse its subtopics and questions.'}</p>
      </div>
      <div className="admin-manager-tools">
        {selectedPattern ? <>
          <label className="search-box topic-question-search"><Search size={16}/><input placeholder="Search this subtopic" value={search} onChange={event => { setSearch(event.target.value); loadQuestions(event.target.value).catch(error => setMessage(error.response?.data?.message || 'Could not search questions.')); }}/></label>
          <button className="outline-button" type="button" onClick={backToPatterns}><ArrowLeft size={15}/>{selectedTopic?.title}</button>
          <button className="outline-button" type="button" onClick={backToTopics}>All topics</button>
          <button className="primary-button" type="button" onClick={startNewQuestion}><Plus size={16}/>Add Question</button>
        </> : selectedTopic ? <button className="outline-button" type="button" onClick={backToTopics}><ArrowLeft size={15}/>All topics</button> : <label className="search-box"><Search size={16}/><input placeholder="Find a topic" value={search} onChange={event => setSearch(event.target.value)}/></label>}
      </div>
    </div>
    {message && <p className={/Could not|failed/i.test(message) ? 'form-error' : 'success-message'} role="status">{message}</p>}
    {!selectedTopic ? <div className="admin-topic-grid">
      {topics.filter(topic => topic.title.toLowerCase().includes(search.toLowerCase())).map(topic => <button type="button" className="admin-topic-card" key={topic._id} onClick={() => openTopic(topic)}>
        <span className="admin-topic-card-icon"><BookOpen size={19}/></span>
        <span className="admin-topic-card-copy"><b>{topic.title}</b><small>{topic.questionCount || 0} questions</small></span>
        <span className="admin-topic-card-arrow"><ArrowRight size={17}/></span>
      </button>)}
      {topics.length === 0 && <p className="muted">No topics are available yet. Create a topic before adding questions.</p>}
    </div> : !selectedPattern ? <div className="admin-topic-grid admin-subtopic-grid">
      {matchingPatterns.filter(pattern => pattern.title.toLowerCase().includes(search.toLowerCase())).map(pattern => <button type="button" className="admin-topic-card" key={pattern._id} onClick={() => openPattern(pattern)}>
        <span className="admin-topic-card-icon"><BookOpen size={19}/></span>
        <span className="admin-topic-card-copy"><b>{pattern.title}</b><small>{pattern.questionCount || 0} questions</small></span>
        <span className="admin-topic-card-arrow"><ArrowRight size={17}/></span>
      </button>)}
      {matchingPatterns.length === 0 && <p className="muted">This topic has no subtopics yet. Add a pattern to this topic before creating questions.</p>}
    </div> : <>
      {formOpen && <form className="admin-form topic-question-form" onSubmit={save}>
        <div className="form-wide topic-form-heading"><span className="eyebrow">{editing ? 'EDIT QUESTION' : 'NEW QUESTION'}</span><h3>{editing ? 'Update question details' : `Add a question to ${selectedPattern.title}`}</h3></div>
        <label>Question title<input required maxLength={180} value={form.title} onChange={event => change('title', event.target.value)}/></label>
        <label>Slug<input required maxLength={180} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." value={form.slug} onChange={event => change('slug', event.target.value)}/></label>
        <label>Difficulty<select value={form.difficulty} onChange={event => change('difficulty', event.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label>Subtopic<select required value={form.patternId} onChange={event => change('patternId', event.target.value)}><option value="">Choose subtopic</option>{matchingPatterns.map(pattern => <option key={pattern._id} value={pattern._id}>{pattern.title}</option>)}</select></label>
        <label className="form-wide">Question description<textarea required rows={5} value={form.problemStatement} onChange={event => change('problemStatement', event.target.value)}/></label>
        <label>Constraints, one per line<textarea rows={3} value={form.constraintsText} onChange={event => change('constraintsText', event.target.value)}/></label>
        <label>Hints, one per line<textarea rows={3} value={form.hintsText} onChange={event => change('hintsText', event.target.value)}/></label>
        <label className="form-wide">Examples in JSON<textarea rows={4} placeholder='[{"input":"...","output":"..."}]' value={form.examplesText} onChange={event => change('examplesText', event.target.value)}/></label>
        <label>Brute-force approach<textarea rows={3} value={form.bruteForceExplanation} onChange={event => change('bruteForceExplanation', event.target.value)}/></label>
        <label>Optimized approach<textarea rows={3} value={form.optimizedExplanation} onChange={event => change('optimizedExplanation', event.target.value)}/></label>
        <label>Time complexity<input value={form.timeComplexity} onChange={event => change('timeComplexity', event.target.value)}/></label>
        <label>Space complexity<input value={form.spaceComplexity} onChange={event => change('spaceComplexity', event.target.value)}/></label>
        <label>Python solution<textarea rows={5} value={form.pythonSolution} onChange={event => change('pythonSolution', event.target.value)}/></label>
        <label>Java solution<textarea rows={5} value={form.javaSolution} onChange={event => change('javaSolution', event.target.value)}/></label>
        <label>C++ solution<textarea rows={5} value={form.cppSolution} onChange={event => change('cppSolution', event.target.value)}/></label>
        <label>JavaScript solution<textarea rows={5} value={form.javascriptSolution} onChange={event => change('javascriptSolution', event.target.value)}/></label>
        <div className="form-wide topic-links-heading"><span className="eyebrow">REFERENCE LINKS</span><small className="muted">Add the destinations available for this question.</small></div>
        <label>LeetCode URL<input type="url" maxLength={500} placeholder="https://leetcode.com/problems/..." value={form.leetcodeUrl} onChange={event => change('leetcodeUrl', event.target.value)}/></label>
        <label>GitHub URL<input type="url" maxLength={500} placeholder="https://github.com/..." value={form.githubUrl} onChange={event => change('githubUrl', event.target.value)}/></label>
        <label>YouTube URL<input type="url" maxLength={500} placeholder="https://youtube.com/watch?v=..." value={form.youtubeUrl} onChange={event => change('youtubeUrl', event.target.value)}/></label>
        <label>GeeksforGeeks URL<input type="url" maxLength={500} value={form.geeksforgeeksUrl} onChange={event => change('geeksforgeeksUrl', event.target.value)}/></label>
        <label>Published<select value={String(form.isPublished)} onChange={event => change('isPublished', event.target.value === 'true')}><option value="true">Yes</option><option value="false">No</option></select></label>
        <div className="form-wide form-actions"><button className="primary-button" disabled={busy}><Save size={15}/>{busy ? 'Saving...' : editing ? 'Update question' : 'Add question'}</button><button type="button" className="outline-button" onClick={() => { setFormOpen(false); setEditing(null); setForm({ ...emptyQuestion, topicId }); }}>Cancel</button></div>
      </form>}
      <div className="topic-question-list">
        {questions.map(question => <article className="topic-question-row" key={question._id}>
          <div className="topic-question-copy"><div className="topic-question-title"><b>{question.title}</b><span className={'difficulty ' + String(question.difficulty || 'medium').toLowerCase()}>{question.difficulty}</span>{question.isPublished === false && <span className="admin-topic-draft">Draft</span>}</div><small>{question.slug} · {question.patternId?.title || 'No pattern'}</small>
            <div className="topic-question-links">{[['LeetCode', question.externalLinks?.leetcode], ['GitHub', question.externalLinks?.github], ['YouTube', question.externalLinks?.youtube]].filter(([, url]) => url).map(([label, url]) => <a href={url as string} target="_blank" rel="noreferrer" key={label as string}>{label}</a>)}</div>
          </div>
          <div className="admin-sheet-actions"><button className="outline-button" type="button" onClick={() => editQuestion(question)}><Pencil size={14}/>Edit</button><button className="outline-button danger" type="button" onClick={() => removeQuestion(question)}><Trash2 size={14}/>Delete</button></div>
        </article>)}
        {loadingQuestions && <p className="muted" role="status">Loading questions for {selectedPattern.title}...</p>}
        {!loadingQuestions && questions.length === 0 && !formOpen && <div className="admin-sheet-empty"><BookOpen size={26}/><b>No questions in {selectedPattern.title} yet</b><span>Add the first question to this subtopic.</span><button className="primary-button" type="button" onClick={startNewQuestion}><Plus size={16}/>Add Question</button></div>}
      </div>
    </>}
  </section>;
}
