'use client';
import { useMemo, useState } from 'react';
import { categories, questions, type Question } from '../lib/questions';

type Mode = 'home' | 'exam' | 'result';
type CheckMode = 'after' | 'instant';

// Plain-language concept notes matched to the exact reviewer subcategories.
const learnByCategory: Record<string, string> = {
  'Word Problems and Operations': 'Translate the words into a math operation. Identify what is given, what is being asked, and whether you need to add, subtract, multiply, divide, use a fraction, or compare percentages. Example: if 3 notebooks cost ₱60, one notebook costs ₱60 ÷ 3 = ₱20.',
  'Data Sufficiency': 'You are deciding whether the statements provide enough information to answer the question—not necessarily solving it immediately. Test Statement 1 alone, Statement 2 alone, and then both together. Example: x + y = 10 is not enough to find x, but adding y = 4 makes x = 6.',
  'Alphabetizing': 'Arrange words by comparing letters from left to right. The first letter that differs decides which word comes first. If one word is the beginning of another, the shorter word usually comes first.',
  'Synonyms': 'A synonym is a word with the same or nearly the same meaning. Check the meaning in the sentence, because two words can be similar but used in different situations. Example: “brief” means “short.”',
  'Antonyms': 'An antonym is a word with the opposite meaning. Identify the meaning of the given word first, then choose the clearest opposite. Example: “scarce” is the opposite of “abundant.”',
  'Single-Word Analogy': 'An analogy tests the relationship between two words. State the relationship in a short phrase, then find the option with the same relationship. Example: “bird : nest” means an animal and its home.',
  'Double-Word Analogy': 'Look at the relationship in both word pairs, not just the individual words. Check whether the relationship is cause and effect, part and whole, tool and user, or another clear connection.',
  'Identifying Errors': 'Read the whole sentence and check grammar, subject-verb agreement, pronouns, verb tense, modifiers, and word choice. Example: a singular subject such as “The applicant” normally takes “is,” not “are.”',
  'Paragraph Development': 'A well-organized paragraph has a clear main idea, supporting details, and a logical order. Look for sequence words, cause-and-effect clues, and sentences that introduce or conclude the topic.',
  'Correct Usage': 'Choose the word or phrase that is grammatically correct and fits the meaning. Check agreement, tense, pronoun reference, prepositions, and commonly confused words.',
  'Reading Comprehension': 'Answer from the passage, not from personal opinion or outside knowledge. Find the sentence that supports the answer and distinguish the author’s main idea from minor details.',
  'Kasingkahulugan': 'Ang kasingkahulugan ay salitang kapareho o malapit ang kahulugan. Unawain muna ang salita ayon sa pangungusap bago pumili. Halimbawa: “masaya” at “maligaya.”',
  'Kasalungat': 'Ang kasalungat ay salitang kabaligtaran ang kahulugan. Tukuyin muna ang ibig sabihin ng salita at piliin ang pinakatumpak na kabaligtaran. Halimbawa: “mabilis” at “mabagal.”',
  'Mga Kawikaan': 'Ang kawikaan ay pahayag na may aral o payo. Huwag unawain nang literal lamang; isipin ang mensahe o aral na ipinahihiwatig nito.',
  'Wastong Gamit': 'Suriin kung ang salita ay angkop sa kahulugan at wastong gamit nito sa pangungusap. Bigyang-pansin ang baybay, pang-ugnay, panghalip, at anyo ng pandiwa.',
  'Pagkilala sa mga Mali': 'Basahin ang buong pangungusap at hanapin ang bahaging may mali sa gramatika, baybay, gamit ng salita, o pagkakaugnay ng mga bahagi nito.',
  'Philippine Constitution': 'The 1987 Philippine Constitution is the country’s fundamental law. For questions, focus on the exact constitutional principle, the branch or institution involved, and the wording of the relevant provision.',
  'Inductive Reasoning': 'Inductive reasoning means finding a general pattern from examples. For number or letter sequences, compare the gaps, repeated operations, alternating terms, and changes from one item to the next.',
  'Abstract Reasoning': 'Abstract reasoning uses visual or symbolic patterns. Check one feature at a time: shape, position, direction, rotation, shading, size, or number of objects. Look for what changes and what stays the same.'
};

function learnFor(question: Question) {
  return learnByCategory[question.category] || 'Identify the main concept being tested. Review the given information, notice the rule or relationship, and apply that rule consistently to the choices.';
}

export default function Home() {
  const [mode, setMode] = useState<Mode>('home');
  const [tips, setTips] = useState(true);
  const [check, setCheck] = useState<CheckMode>('after');
  const [difficulty, setDifficulty] = useState('All');
  const [subject, setSubject] = useState('All');
  const [count, setCount] = useState(20);
  const [items, setItems] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [show, setShow] = useState(false);
  const [ai, setAi] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  const current = items[index];
  const score = items.reduce((n, q) => n + (answers[q.id] === q.answer ? 1 : 0), 0);
  const filtered = useMemo(
    () => questions.filter(q => (subject === 'All' || q.subject === subject) && (difficulty === 'All' || q.difficulty === difficulty)),
    [subject, difficulty]
  );

  function start() {
    const pool = filtered.length ? filtered : questions;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setItems(shuffled.slice(0, Math.min(count, shuffled.length)));
    setAnswers({});
    setIndex(0);
    setShow(false);
    setMode('exam');
  }

  function pick(n: number) {
    if (!current) return;
    setAnswers(a => ({ ...a, [current.id]: n }));
    if (check === 'instant') setShow(true);
  }

  function next() {
    if (index < items.length - 1) {
      setIndex(i => i + 1);
      setShow(false);
    } else {
      setMode('result');
    }
  }

  async function askAI() {
    setAiBusy(true);
    setAi('');
    try {
      const r = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Teach me the following CSC reviewer topic: ' + (subject === 'All' ? 'Civil Service Exam Professional Level' : subject) + '. Include a simple explanation, a practical example, and numbered step-by-step solving tips.' })
      });
      const d = await r.json();
      setAi(d.text || d.error || 'No response.');
    } catch {
      setAi('Could not connect. Please try again.');
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="top">
        <div className="brand"><span className="brandmark">C</span><div><b>CSC READY</b><small>PROFESSIONAL LEVEL REVIEWER</small></div></div>
        <span className="pill">YOUR DAILY REVIEW</span>
      </header>

      {mode === 'home' && <>
        <section className="hero">
          <div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Prepare with purpose.<br /><em>Pass with confidence.</em></h1>
          <p>A simple, guided reviewer for the Civil Service Exam – Professional Level. Practice at your pace and learn from every answer.</p>
          <div className="heroactions"><button className="primary" onClick={start}>Start practice <span>→</span></button><span className="muted">No question generation needed to begin.</span></div>
          <div className="stats"><div><b>{questions.length}</b><small>STARTER QUESTIONS</small></div><div><b>4</b><small>MAIN SUBJECTS</small></div><div><b>150</b><small>FULL MOCK EXAM</small></div></div>
        </section>

        <section className="panel">
          <div className="sectionhead"><div><div className="eyebrow">MAKE IT YOURS</div><h2>Set up your session</h2></div><span className="step">01 / 02</span></div>
          <div className="settings">
            <label>Subject<select value={subject} onChange={e => setSubject(e.target.value)}><option>All</option>{categories.map(c => <option key={c.subject}>{c.subject}</option>)}</select></label>
            <label>Difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>All</option><option>Easy</option><option>Moderate</option><option>Hard</option></select></label>
            <label>Questions<select value={count} onChange={e => setCount(Number(e.target.value))}><option value="10">10 questions</option><option value="20">20 questions</option><option value="30">30 questions</option><option value="150">150 questions (full mock)</option></select></label>
          </div>
          <div className="options">
            <label className="toggle"><input type="checkbox" checked={tips} onChange={e => setTips(e.target.checked)} /><span className="switch" /><span><b>Tips & Tricks</b><small>Show a helpful solving tip with each question</small></span></label>
            <div className="checkmode"><b>Check answers</b><div><label><input type="radio" checked={check === 'after'} onChange={() => setCheck('after')} /> After the exam</label><label><input type="radio" checked={check === 'instant'} onChange={() => setCheck('instant')} /> Immediately</label></div></div>
          </div>
          <button className="primary full" onClick={start}>Begin session <span>→</span></button>
        </section>

        <section className="bottomgrid">
          <div className="panel subjects"><div className="eyebrow">WHAT YOU'LL REVIEW</div><h2>Four areas. One goal.</h2>{categories.map((c, i) => <div className="subjectrow" key={c.subject}><span className="subjectnum">0{i + 1}</span><div><b>{c.subject}</b><small>{c.items.join(' · ')}</small></div></div>)}</div>
          <div className="panel tutor"><div className="eyebrow">NEED A LITTLE HELP?</div><h2>Learn it step by step.</h2><p>Ask the AI tutor to explain a topic in plain language, with examples and a simple solving method.</p><button className="secondary" onClick={askAI} disabled={aiBusy}>{aiBusy ? 'Preparing explanation…' : 'Explain a topic →'}</button>{ai && <div className="airesult">{ai}</div>}</div>
        </section>
        <p className="footnote">Practice questions are original study materials, not official or leaked CSC examination questions. Starter bank currently contains {questions.length} questions.</p>
      </>}

      {mode === 'exam' && current && <section className="exam">
        <div className="examtop"><button className="back" onClick={() => setMode('home')}>← Exit session</button><span className="pill">{current.subject}</span></div>
        <div className="progresslabel"><span>QUESTION {index + 1} OF {items.length}</span><span>{Math.round((index + 1) / items.length * 100)}%</span></div>
        <div className="progress"><i style={{ width: `${(index + 1) / items.length * 100}%` }} /></div>
        <div className="qmeta"><span>{current.category}</span><span className="difficulty">{current.difficulty}</span></div>
        <h1 className="question">{current.question}</h1>
        <div className="choices">{current.choices.map((c, n) => <button key={n} className={`choice ${answers[current.id] === n ? 'selected' : ''} ${show && n === current.answer ? 'correct' : ''} ${show && answers[current.id] === n && n !== current.answer ? 'wrong' : ''}`} onClick={() => pick(n)}><span>{String.fromCharCode(65 + n)}</span>{c}</button>)}</div>

        {tips && <section className="learningbox tipbox"><div className="learningheading"><b>TIP — HOW TO APPROACH IT</b><span>STRATEGY</span></div><p>{current.tip}</p></section>}
        <section className="learningbox learnbox"><div className="learningheading"><b>LEARN — WHAT YOU NEED TO KNOW</b><span>CONCEPT</span></div><p>{learnFor(current)}</p></section>
        {show && <section className="learningbox solutionbox"><div className="learningheading"><b>SOLUTION — WHY THIS IS THE ANSWER</b><span>{answers[current.id] === current.answer ? 'CORRECT' : 'REVIEW'}</span></div><p className="answerline">{answers[current.id] === current.answer ? 'Correct answer!' : `Correct answer: ${String.fromCharCode(65 + current.answer)}. ${current.choices[current.answer]}`}</p><p>{current.explanation}</p></section>}

        <div className="examnav"><span>{Object.keys(answers).length} answered</span><button className="primary" disabled={answers[current.id] === undefined} onClick={() => check === 'instant' && !show ? setShow(true) : next()}>{check === 'instant' && !show ? 'Check answer' : index === items.length - 1 ? 'Finish session' : 'Next question →'}</button></div>
      </section>}

      {mode === 'result' && <section className="panel result">
        <div className="eyebrow">SESSION COMPLETE</div>
        <h1>Good work.<br /><em>Keep building momentum.</em></h1>
        <div className="score"><b>{score}</b><span>/ {items.length}</span></div>
        <p>You answered {score} correctly out of {items.length} questions ({Math.round(score / items.length * 100)}%).</p>
        <div className="resultactions"><button className="primary" onClick={() => { setMode('home'); setSubject('All'); }}>Back to home</button><button className="secondary" onClick={start}>Try another session</button></div>
        {check === 'after' && <div className="reviewsection"><div className="eyebrow">LEARN FROM EVERY QUESTION</div><h2>Answer review</h2>{items.map((q, i) => <article className="reviewcard" key={q.id}><div className="reviewmeta">QUESTION {i + 1} · {q.category}</div><h3>{q.question}</h3><p className="reviewanswer">Your answer: {answers[q.id] === undefined ? 'Not answered' : `${String.fromCharCode(65 + answers[q.id])}. ${q.choices[answers[q.id]]}`}</p><p className="reviewanswer">Correct answer: {String.fromCharCode(65 + q.answer)}. {q.choices[q.answer]}</p>{tips && <div className="reviewpart"><b>TIP — HOW TO APPROACH IT</b><p>{q.tip}</p></div>}<div className="reviewpart"><b>LEARN — WHAT YOU NEED TO KNOW</b><p>{learnFor(q)}</p></div><div className="reviewpart"><b>SOLUTION — WHY THIS IS THE ANSWER</b><p>{q.explanation}</p></div></article>)}</div>}
      </section>}

      <footer>CSC READY <span>·</span> Study consistently. Improve steadily.</footer>
    </main>
  );
}
