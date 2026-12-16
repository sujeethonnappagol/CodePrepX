import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Eye, Pencil, Plus, Save, Search, Trash2 } from 'lucide-react';
import { api } from './api';

type Row = Record<string, any>;
const emptyQuestion: Row = { title: '', slug: '', difficulty: 'Easy', problemStatement: '', topicId: '', patternId: '', platform: 'Other', externalUrl: '', isPublished: false, constraintsText: '', examplesText: '', hintsText: '', bruteForceExplanation: '', optimizedApproach: '', algorithmExplanation: '', timeComplexity: '', spaceComplexity: '', pythonSolution: '', javaSolution: '', cppSolution: '', javascriptSolution: '', tagsText: '', leetcodeUrl: '', githubUrl: '', youtubeUrl: '', geeksforgeeksUrl: '' };

export default function AdminQuestions({ management = 'topics' }: { management?: 'topics' | 'subtopics' | 'questions' }) {
  const location = useLocation();
  const initialMode = new URLSearchParams(location.search).get('mode');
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
  const [topicEditorOpen, setTopicEditorOpen] = useState(false);
  const [patternEditorOpen, setPatternEditorOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<string | null>(null);
  const [editingPattern, setEditingPattern] = useState<string | null>(null);
  const [topicForm, setTopicForm] = useState<Row>({ title: '', description: '', order: 0, isPublished: true });
  const [patternForm, setPatternForm] = useState<Row>({ title: '', description: '', order: 0, isPublished: true });
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [viewQuestion, setViewQuestion] = useState<Row | null>(null);
  const pageSize = 10;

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
    setTopics(current => current.map(topic => topic._id === selectedTopicId ? { ...topic, questionCount: topicRows.length, publishedQuestionCount: topicRows.filter(question => question.isPublished !== false).length } : topic));
    setPatterns(current => current.map(pattern => {
      if (referenceId(pattern.topicId) !== selectedTopicId) return pattern;
      const questionsForSubtopic = topicRows.filter(question => referenceId(question.topicId) === selectedTopicId && referenceId(question.patternId) === pattern._id);
      return { ...pattern, questionCount: questionsForSubtopic.length, publishedQuestionCount: questionsForSubtopic.filter(question => question.isPublished !== false).length, difficultyDistribution: { Easy: questionsForSubtopic.filter(question => question.difficulty === 'Easy').length, Medium: questionsForSubtopic.filter(question => question.difficulty === 'Medium').length, Hard: questionsForSubtopic.filter(question => question.difficulty === 'Hard').length } };
    }));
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

  useEffect(() => {
    if (initialMode === 'new-topic') startTopicEditor();
  }, [location.search]);

  async function openTopic(topic: Row) {
    setTopicId(topic._id);
    setPatternId('');
    setQuestions([]);
    setSearch('');
    setPage(1);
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

  async function openTopicForSubtopic(topic: Row) {
    setTopicId(topic._id);
    setPatternId('');
    setQuestions([]);
    setSearch('');
    setFormOpen(false);
    setEditing(null);
    setMessage('');
    setEditingPattern(null);
    setPatternForm({ title: '', description: '', order: topic.subtopicCount || 0, isPublished: true });
    setPatternEditorOpen(true);
    try {
      const topicRows = await fetchTopicQuestions(topic._id);
      setTopicQuestions(topicRows);
      applyTopicCounts(topicRows, topic._id);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not load topic subtopics.');
    }
  }

  async function openPattern(pattern: Row) {
    setPatternId(pattern._id);
    setSearch('');
    setPage(1);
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

  function startTopicEditor(topic?: Row) {
    setEditingTopic(topic?._id || null);
    setTopicForm(topic ? { title: topic.title, description: topic.description || '', order: topic.order || 0, isPublished: topic.isPublished !== false } : { title: '', description: '', order: topics.length, isPublished: true });
    setTopicEditorOpen(true);
    setMessage('');
  }

  async function saveTopic(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = editingTopic ? await api.put(`/topics/${editingTopic}`, topicForm) : await api.post('/topics', topicForm);
      const topicRows = await api.get('/admin/topics');
      setTopics(topicRows.data);
      if (!editingTopic) setTopicId(response.data._id);
      setTopicEditorOpen(false);
      setMessage(editingTopic ? 'Topic updated.' : 'Topic created.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not save this topic.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteTopic(topic: Row) {
    if (!window.confirm(`Delete topic "${topic.title}"? Subtopics or questions must be reassigned or deleted first.`)) return;
    try {
      await api.delete(`/topics/${topic._id}`);
      setTopics(current => current.filter(item => item._id !== topic._id));
      setMessage('Topic deleted.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not delete this topic.');
    }
  }

  function startPatternEditor(pattern?: Row) {
    setEditingPattern(pattern?._id || null);
    setPatternForm(pattern ? { title: pattern.title, description: pattern.description || '', order: pattern.order || 0, isPublished: pattern.isPublished !== false } : { title: '', description: '', order: matchingPatterns.length, isPublished: true });
    setPatternEditorOpen(true);
    setMessage('');
  }

  async function savePattern(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { ...patternForm, topicId };
      if (editingPattern) await api.put(`/patterns/${editingPattern}`, payload);
      else await api.post('/patterns', payload);
      const response = await api.get('/admin/patterns');
      setPatterns(response.data);
      const topicResponse = await api.get('/admin/topics');
      setTopics(topicResponse.data);
      setPatternEditorOpen(false);
      setMessage(editingPattern ? 'Subtopic updated.' : 'Subtopic created.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not save this subtopic.');
    } finally {
      setBusy(false);
    }
  }

  async function deletePattern(pattern: Row) {
    if (!window.confirm(`Delete subtopic "${pattern.title}"? Questions must be reassigned or deleted first.`)) return;
    try {
      await api.delete(`/patterns/${pattern._id}`);
      setPatterns(current => current.filter(item => item._id !== pattern._id));
      setMessage('Subtopic deleted.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not delete this subtopic.');
    }
  }

  async function setTopicPublished(topic: Row, nextPublished: boolean) {
    setBusy(true);
    try {
      const response = await api.put(`/topics/${topic._id}`, { isPublished: nextPublished });
      setTopics(current => current.map(item => item._id === topic._id ? { ...item, isPublished: response.data.isPublished } : item));
      setMessage(nextPublished ? `Topic "${topic.title}" published.` : `Topic "${topic.title}" unpublished. Its questions are hidden from students.`);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not update topic publish status.');
    } finally {
      setBusy(false);
    }
  }

  async function setPatternPublished(pattern: Row, nextPublished: boolean) {
    setBusy(true);
    try {
      const response = await api.put(`/patterns/${pattern._id}`, { isPublished: nextPublished });
      setPatterns(current => current.map(item => item._id === pattern._id ? { ...item, isPublished: response.data.isPublished } : item));
      setMessage(nextPublished ? `Subtopic "${pattern.title}" published.` : `Subtopic "${pattern.title}" unpublished. Its questions are hidden from students.`);
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not update subtopic publish status.');
    } finally {
      setBusy(false);
    }
  }

  async function setQuestionPublished(question: Row, nextPublished: boolean) {
    setBusy(true);
    try {
      await api.put(`/problems/${question._id}`, { isPublished: nextPublished });
      await refreshSelectedTopic();
      setMessage(nextPublished ? 'Question published.' : 'Question unpublished. It will not appear to students.');
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not update publish status.');
    } finally {
      setBusy(false);
    }
  }

  function renderPublishButtons(isPublished: boolean, onChange: (next: boolean) => void) {
    return (
      <span className="publish-button-group" role="group" aria-label="Publication actions">
        <button className={'outline-button publish-action ' + (isPublished ? 'is-active' : '')} type="button" disabled={busy || isPublished} onClick={() => onChange(true)}>Publish</button>
        <button className={'outline-button unpublish-action ' + (!isPublished ? 'is-active' : '')} type="button" disabled={busy || !isPublished} onClick={() => onChange(false)}>Unpublish</button>
      </span>
    );
  }

  function startNewQuestion(pattern?: Row) {
    const selectedPatternId = pattern?._id || patternId;
    if (pattern) setPatternId(pattern._id);
    setEditing(null);
    setForm({ ...emptyQuestion, topicId, patternId: selectedPatternId });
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
      platform: question.platform || 'Other',
      externalUrl: question.externalUrl || '',
      constraintsText: (question.constraints || []).join('\n'),
      examplesText: question.examples?.length ? JSON.stringify(question.examples, null, 2) : '',
      hintsText: (question.hints || []).join('\n'),
      pythonSolution: question.solutions?.python || '',
      javaSolution: question.solutions?.java || '',
      cppSolution: question.solutions?.cpp || '',
      javascriptSolution: question.solutions?.javascript || '',
      optimizedApproach: question.optimizedApproach || question.optimizedExplanation || '',
      algorithmExplanation: question.algorithmExplanation || '',
      tagsText: (question.tags || []).join(', '),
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
        description: form.problemStatement,
        topicId: form.topicId || topicId,
        patternId: form.patternId,
        platform: form.platform,
        externalUrl: form.externalUrl,
        isPublished: form.isPublished,
        constraints: form.constraintsText.split('\n').map((value: string) => value.trim()).filter(Boolean),
        examples: form.examplesText ? JSON.parse(form.examplesText) : [],
        hints: form.hintsText.split('\n').map((value: string) => value.trim()).filter(Boolean),
        bruteForceExplanation: form.bruteForceExplanation,
        optimizedApproach: form.optimizedApproach,
        algorithmExplanation: form.algorithmExplanation,
        timeComplexity: form.timeComplexity,
        spaceComplexity: form.spaceComplexity,
        solutions: { python: form.pythonSolution, java: form.javaSolution, cpp: form.cppSolution, javascript: form.javascriptSolution },
        tags: form.tagsText.split(',').map((value: string) => value.trim()).filter(Boolean),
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
    setPatternEditorOpen(false);
    setTopicEditorOpen(false);
    setEditing(null);
    setMessage('');
  }

  function backToPatterns() {
    setPatternId('');
    setQuestions([]);
    setSearch('');
    setFormOpen(false);
    setPatternEditorOpen(false);
    setEditing(null);
    setMessage('');
  }

  const difficultyOrder: Record<string, number> = { Easy: 0, Medium: 1, Hard: 2 };
  const filteredQuestions = questions
    .filter(question => difficultyFilter === 'All' || question.difficulty === difficultyFilter)
    .sort((a, b) => (difficultyOrder[a.difficulty] ?? 3) - (difficultyOrder[b.difficulty] ?? 3) || String(a.title || '').localeCompare(String(b.title || '')));
  const pageCount = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const visibleQuestions = filteredQuestions.slice((page - 1) * pageSize, page * pageSize);

  return <section className="panel admin-manager topic-question-manager">
    <div className="admin-manager-head">
      <div>
        <span className="eyebrow">DSA CONTENT MANAGEMENT</span>
        <h2>{selectedPattern?.title || selectedTopic?.title || (management === 'subtopics' ? 'Manage subtopics' : management === 'questions' ? 'Manage questions' : 'All topics')}</h2>
        <nav className="admin-content-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/admin/dashboard">Admin</Link><span>›</span><Link to="/admin/questions">DSA Content</Link>
          {selectedTopic&&<><span>›</span><button type="button" onClick={backToPatterns}>{selectedTopic.title}</button></>}
          {selectedPattern&&<><span>›</span><b>{selectedPattern.title}</b><span>›</span><b>Questions</b></>}
        </nav>
        <p className="muted">{selectedPattern ? `${selectedPattern.questionCount || 0} total · ${selectedPattern.publishedQuestionCount || 0} published` : selectedTopic ? `${matchingPatterns.length} subtopics. Select one to manage its questions.` : 'Manage topics, subtopics, and questions as a hierarchy.'}</p>
      </div>
      <div className="admin-manager-tools">
        {selectedPattern ? <>
          <label className="search-box topic-question-search"><Search size={16}/><input placeholder="Search this subtopic" value={search} onChange={event => { setSearch(event.target.value); setPage(1); loadQuestions(event.target.value).catch(error => setMessage(error.response?.data?.message || 'Could not search questions.')); }}/></label>
          <select aria-label="Filter by difficulty" value={difficultyFilter} onChange={event => { setDifficultyFilter(event.target.value); setPage(1); }}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
          <button className="outline-button" type="button" onClick={backToPatterns}><ArrowLeft size={15}/>{selectedTopic?.title}</button>
          <button className="outline-button" type="button" onClick={backToTopics}>All topics</button>
          <button className="primary-button" type="button" onClick={startNewQuestion}><Plus size={16}/>Add New Question</button>
        </> : selectedTopic ? <>
          <button className="outline-button" type="button" onClick={backToTopics}><ArrowLeft size={15}/>All topics</button>
          <button className="primary-button" type="button" onClick={() => startPatternEditor()}><Plus size={16}/>Add Subtopic</button>
        </> : <>
          <label className="search-box"><Search size={16}/><input placeholder="Search topics" value={search} onChange={event => setSearch(event.target.value)}/></label>
          <button className="primary-button" type="button" onClick={() => startTopicEditor()}><Plus size={16}/>Add New Topic</button>
        </>}
      </div>
    </div>
    {message && <p className={/Could not|failed/i.test(message) ? 'form-error' : 'success-message'} role="status">{message}</p>}
    {topicEditorOpen&&<form className="admin-form topic-question-form" onSubmit={saveTopic}><div className="form-wide topic-form-heading"><span className="eyebrow">{editingTopic?'EDIT TOPIC':'NEW TOPIC'}</span><h3>{editingTopic?'Update topic':'Add a main DSA topic'}</h3></div><label>Topic name<input required maxLength={100} value={topicForm.title} onChange={event=>setTopicForm({...topicForm,title:event.target.value})}/></label><label>Display order<input type="number" value={topicForm.order} onChange={event=>setTopicForm({...topicForm,order:Number(event.target.value)})}/></label><label className="form-wide">Description<textarea maxLength={1000} rows={3} value={topicForm.description} onChange={event=>setTopicForm({...topicForm,description:event.target.value})}/></label><label>Published<select value={String(topicForm.isPublished)} onChange={event=>setTopicForm({...topicForm,isPublished:event.target.value==='true'})}><option value="true">Published</option><option value="false">Draft</option></select></label><div className="form-wide form-actions"><button className="primary-button" disabled={busy}><Save size={15}/>{busy?'Saving...':editingTopic?'Save topic':'Create topic'}</button><button type="button" className="outline-button" onClick={()=>setTopicEditorOpen(false)}>Cancel</button></div></form>}
    {patternEditorOpen&&selectedTopic&&<form className="admin-form topic-question-form" onSubmit={savePattern}><div className="form-wide topic-form-heading"><span className="eyebrow">{editingPattern?'EDIT SUBTOPIC':'NEW SUBTOPIC'}</span><h3>{editingPattern?'Update subtopic':`Add a subtopic to ${selectedTopic.title}`}</h3></div><label>Subtopic name<input required maxLength={120} value={patternForm.title} onChange={event=>setPatternForm({...patternForm,title:event.target.value})}/></label><label>Display order<input type="number" value={patternForm.order} onChange={event=>setPatternForm({...patternForm,order:Number(event.target.value)})}/></label><label className="form-wide">Short description<textarea maxLength={1000} rows={3} value={patternForm.description} onChange={event=>setPatternForm({...patternForm,description:event.target.value})}/></label><label>Published<select value={String(patternForm.isPublished)} onChange={event=>setPatternForm({...patternForm,isPublished:event.target.value==='true'})}><option value="true">Published</option><option value="false">Draft</option></select></label><div className="form-wide form-actions"><button className="primary-button" disabled={busy}><Save size={15}/>{busy?'Saving...':editingPattern?'Save subtopic':'Create subtopic'}</button><button type="button" className="outline-button" onClick={()=>setPatternEditorOpen(false)}>Cancel</button></div></form>}
    {!selectedTopic ? <div className="admin-topic-grid">
      {topics.filter(topic => topic.title.toLowerCase().includes(search.toLowerCase())).map(topic => <article className="admin-topic-entry" key={topic._id}>
        <button type="button" className="admin-topic-card" onClick={() => openTopic(topic)}><span className="admin-topic-card-icon"><BookOpen size={19}/></span><span className="admin-topic-card-copy"><b>{topic.title}</b><small>{topic.description || 'No description added.'}</small><small>{topic.subtopicCount || 0} subtopics · {topic.questionCount || 0} questions · {topic.publishedQuestionCount || 0} published</small></span><span className="admin-topic-card-arrow"><ArrowRight size={17}/></span></button>
        <div className="admin-topic-actions"><span className={'admin-topic-draft '+(topic.isPublished===false?'':'published')}>{topic.isPublished===false?'Draft':'Published'}</span>{renderPublishButtons(topic.isPublished!==false,next=>setTopicPublished(topic,next))}<button className="outline-button" type="button" onClick={()=>startTopicEditor(topic)}><Pencil size={14}/>Edit</button><button className="outline-button danger" type="button" onClick={()=>deleteTopic(topic)}><Trash2 size={14}/>Delete</button><button className="outline-button" type="button" onClick={()=>openTopicForSubtopic(topic)}><Plus size={14}/>Add Subtopic</button><button className="outline-button" type="button" onClick={()=>openTopic(topic)}>View Subtopics</button></div>
      </article>)}
      {topics.length === 0 && <p className="muted">No topics are available yet. Create a topic before adding questions.</p>}
    </div> : !selectedPattern ? <div className="admin-topic-grid admin-subtopic-grid">
      {matchingPatterns.filter(pattern => pattern.title.toLowerCase().includes(search.toLowerCase())).map(pattern => <article className="admin-topic-entry" key={pattern._id}>
        <button type="button" className="admin-topic-card" onClick={() => openPattern(pattern)}><span className="admin-topic-card-icon"><BookOpen size={19}/></span><span className="admin-topic-card-copy"><b>{pattern.title}</b><small>{pattern.description || 'No description added.'}</small><small>{pattern.questionCount || 0} questions · {pattern.publishedQuestionCount || 0} published</small><small>Easy {pattern.difficultyDistribution?.Easy||0} · Medium {pattern.difficultyDistribution?.Medium||0} · Hard {pattern.difficultyDistribution?.Hard||0}</small></span><span className="admin-topic-card-arrow"><ArrowRight size={17}/></span></button>
        <div className="admin-topic-actions"><span className={'admin-topic-draft '+(pattern.isPublished===false?'':'published')}>{pattern.isPublished===false?'Draft':'Published'}</span>{renderPublishButtons(pattern.isPublished!==false,next=>setPatternPublished(pattern,next))}<button className="outline-button" type="button" onClick={()=>startPatternEditor(pattern)}><Pencil size={14}/>Edit</button><button className="outline-button danger" type="button" onClick={()=>deletePattern(pattern)}><Trash2 size={14}/>Delete</button><button className="outline-button" type="button" onClick={()=>startNewQuestion(pattern)}><Plus size={14}/>Add Question</button><button className="outline-button" type="button" onClick={()=>openPattern(pattern)}>View Questions</button></div>
      </article>)}
      {matchingPatterns.length === 0 && <p className="muted">This topic has no subtopics yet. Add a pattern to this topic before creating questions.</p>}
    </div> : <>
      {formOpen && <form className="admin-form topic-question-form" onSubmit={save}>
        <div className="form-wide topic-form-heading"><span className="eyebrow">{editing ? 'EDIT QUESTION' : 'NEW QUESTION'}</span><h3>{editing ? 'Update question details' : `Add a question to ${selectedPattern.title}`}</h3></div>
        <label>Question title<input required maxLength={180} value={form.title} onChange={event => change('title', event.target.value)}/></label>
        <label>Slug<input required maxLength={180} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." value={form.slug} onChange={event => change('slug', event.target.value)}/></label>
        <label>Main topic<select required value={form.topicId} onChange={event => {change('topicId',event.target.value);change('patternId','')}}><option value="">Choose topic</option>{topics.map(topic=><option key={topic._id} value={topic._id}>{topic.title}</option>)}</select></label>
        <label>Subtopic<select required value={form.patternId} onChange={event => change('patternId', event.target.value)}><option value="">Choose subtopic</option>{patterns.filter(pattern=>referenceId(pattern.topicId)===referenceId(form.topicId)).map(pattern => <option key={pattern._id} value={pattern._id}>{pattern.title}</option>)}</select></label>
        <label>Difficulty<select value={form.difficulty} onChange={event => change('difficulty', event.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label>External platform<select value={form.platform} onChange={event=>change('platform',event.target.value)}><option>LeetCode</option><option>GeeksforGeeks</option><option>HackerRank</option><option>Other</option></select></label>
        <label className="form-wide">External problem URL<input type="url" maxLength={500} value={form.externalUrl} onChange={event=>change('externalUrl',event.target.value)} placeholder="https://..."/></label>
        <label className="form-wide">Problem description<textarea required rows={5} value={form.problemStatement} onChange={event => change('problemStatement', event.target.value)}/></label>
        <label>Constraints, one per line<textarea rows={3} value={form.constraintsText} onChange={event => change('constraintsText', event.target.value)}/></label>
        <label>Hints, one per line<textarea rows={3} value={form.hintsText} onChange={event => change('hintsText', event.target.value)}/></label>
        <label className="form-wide">Examples in JSON<textarea rows={4} placeholder='[{"input":"...","output":"..."}]' value={form.examplesText} onChange={event => change('examplesText', event.target.value)}/></label>
        <label>Brute-force approach<textarea rows={3} value={form.bruteForceExplanation} onChange={event => change('bruteForceExplanation', event.target.value)}/></label>
        <label>Optimized approach<textarea rows={3} value={form.optimizedApproach} onChange={event => change('optimizedApproach', event.target.value)}/></label>
        <label>Algorithm explanation<textarea rows={3} value={form.algorithmExplanation} onChange={event => change('algorithmExplanation', event.target.value)}/></label>
        <label>Time complexity<input value={form.timeComplexity} onChange={event => change('timeComplexity', event.target.value)}/></label>
        <label>Space complexity<input value={form.spaceComplexity} onChange={event => change('spaceComplexity', event.target.value)}/></label>
        <label>Python solution<textarea rows={5} value={form.pythonSolution} onChange={event => change('pythonSolution', event.target.value)}/></label>
        <label>Java solution<textarea rows={5} value={form.javaSolution} onChange={event => change('javaSolution', event.target.value)}/></label>
        <label>C++ solution<textarea rows={5} value={form.cppSolution} onChange={event => change('cppSolution', event.target.value)}/></label>
        <label>JavaScript solution<textarea rows={5} value={form.javascriptSolution} onChange={event => change('javascriptSolution', event.target.value)}/></label>
        <label className="form-wide">Tags, comma separated<input value={form.tagsText} onChange={event=>change('tagsText',event.target.value)} placeholder="array, two-pointers, interview"/></label>
        <div className="form-wide topic-links-heading"><span className="eyebrow">REFERENCE LINKS</span><small className="muted">Add the destinations available for this question.</small></div>
        <label>LeetCode URL<input type="url" maxLength={500} placeholder="https://leetcode.com/problems/..." value={form.leetcodeUrl} onChange={event => change('leetcodeUrl', event.target.value)}/></label>
        <label>GitHub URL<input type="url" maxLength={500} placeholder="https://github.com/..." value={form.githubUrl} onChange={event => change('githubUrl', event.target.value)}/></label>
        <label>YouTube URL<input type="url" maxLength={500} placeholder="https://youtube.com/watch?v=..." value={form.youtubeUrl} onChange={event => change('youtubeUrl', event.target.value)}/></label>
        <label>GeeksforGeeks URL<input type="url" maxLength={500} value={form.geeksforgeeksUrl} onChange={event => change('geeksforgeeksUrl', event.target.value)}/></label>
        <label>Publication status<select value={String(form.isPublished)} onChange={event => change('isPublished', event.target.value === 'true')}><option value="true">Published</option><option value="false">Draft</option></select></label>
        <div className="form-wide form-actions"><button className="primary-button" disabled={busy}><Save size={15}/>{busy ? 'Saving...' : editing ? 'Update question' : 'Add question'}</button><button type="button" className="outline-button" onClick={() => { setFormOpen(false); setEditing(null); setForm({ ...emptyQuestion, topicId }); }}>Cancel</button></div>
      </form>}
      {loadingQuestions&&<p className="muted" role="status">Loading questions for {selectedPattern.title}...</p>}
      {!loadingQuestions&&<div className="admin-table-wrap topic-question-table-wrap"><table className="admin-table topic-question-table"><thead><tr><th>Question title</th><th>Difficulty</th><th>Platform</th><th>Status</th><th>Last updated</th><th>Actions</th></tr></thead><tbody>
        {visibleQuestions.map(question=><tr key={question._id}><td><b>{question.title}</b><small className="topic-question-slug">{question.slug}</small></td><td><span className={'difficulty '+String(question.difficulty||'medium').toLowerCase()}>{question.difficulty}</span></td><td>{question.platform||'Other'}</td><td><span className={'admin-topic-draft '+(question.isPublished===false?'':'published')}>{question.isPublished===false?'Draft':'Published'}</span></td><td>{question.updatedAt?new Date(question.updatedAt).toLocaleDateString():'—'}</td><td><div className="admin-question-table-actions"><button className="outline-button" type="button" aria-label={'View '+question.title} onClick={()=>setViewQuestion(question)}><Eye size={14}/>View</button><button className="outline-button" type="button" aria-label={'Edit '+question.title} onClick={()=>editQuestion(question)}><Pencil size={14}/>Edit</button>{renderPublishButtons(question.isPublished!==false,next=>setQuestionPublished(question,next))}<button className="outline-button danger" type="button" aria-label={'Delete '+question.title} onClick={()=>removeQuestion(question)}><Trash2 size={14}/>Delete</button></div></td></tr>)}
        {visibleQuestions.length===0&&<tr><td colSpan={6}><div className="admin-sheet-empty"><BookOpen size={26}/><b>No matching questions in {selectedPattern.title}</b><span>{questions.length?'Try another difficulty filter or search.':'Add the first question to this subtopic.'}</span><button className="primary-button" type="button" onClick={startNewQuestion}><Plus size={16}/>Add New Question</button></div></td></tr>}
      </tbody></table><div className="topic-question-pagination"><span>{filteredQuestions.length} questions · Page {page} of {pageCount}</span><div><button className="outline-button" disabled={page<=1} onClick={()=>setPage(value=>Math.max(1,value-1))}>Previous</button><button className="outline-button" disabled={page>=pageCount} onClick={()=>setPage(value=>Math.min(pageCount,value+1))}>Next</button></div></div></div>}
      {viewQuestion&&<div className="pwa-modal-backdrop" onClick={()=>setViewQuestion(null)}><section className="pwa-modal admin-question-preview" onClick={event=>event.stopPropagation()}><button className="pwa-close" onClick={()=>setViewQuestion(null)} aria-label="Close">×</button><span className="eyebrow">QUESTION PREVIEW</span><h2>{viewQuestion.title}</h2><p>{viewQuestion.problemStatement}</p><small>{selectedTopic?.title} · {selectedPattern.title} · {viewQuestion.difficulty} · {viewQuestion.isPublished===false?'Draft':'Published'}</small><div className="topic-question-links">{viewQuestion.externalUrl&&<a href={viewQuestion.externalUrl} target="_blank" rel="noreferrer">{viewQuestion.platform||'Open problem'}</a>}{[['LeetCode',viewQuestion.externalLinks?.leetcode],['GitHub',viewQuestion.externalLinks?.github],['YouTube',viewQuestion.externalLinks?.youtube]].filter(([,url])=>url).map(([label,url])=><a href={url as string} target="_blank" rel="noreferrer" key={label as string}>{label}</a>)}</div></section></div>}
    </>}
  </section>;
}
