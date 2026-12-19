import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Database, ExternalLink, Printer, Search } from 'lucide-react';
import { loadUserValue, saveUserValue } from './offlineProgress';
import { getSiteUrl, usePageSeo } from './seo';

type CodeWindow = { filename: string; code: string; caption?: string };
type TopicModule = {
  id: string;
  sheet: string;
  tier: string;
  title: string;
  accent: string;
  summary: string;
  chipsTitle?: string;
  chips?: string[];
  callout?: { kind: 'tip' | 'warn' | 'rule'; label: string; text: string };
  table?: { title: string; headers: string[]; rows: string[][] };
  windows: CodeWindow[];
  questions: string[];
};

const heroCode = `SELECT mastery
FROM   sql_skills
WHERE  level = 'interview'
ORDER  BY confidence DESC;`;

const executionOrderCode = `-- You WRITE it like this:
SELECT ... FROM ... JOIN ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT

-- The engine RUNS it like this:
1  FROM / JOIN      -> build the working set
2  WHERE            -> filter rows
3  GROUP BY         -> collapse into groups
4  HAVING           -> filter groups
5  SELECT           -> pick columns / aliases
6  DISTINCT         -> dedupe
7  ORDER BY         -> sort
8  LIMIT / OFFSET   -> trim`;

const sampleSchemaCode = `employees(id, name, dept_id, manager_id, salary, hire_date)
departments(id, name)
customers(id, name, city)
orders(id, customer_id, amount, order_date)`;

const tiers = [
  { tier: '1 · Read', week: 'Tier 1 ≈ week 1', concepts: 'SELECT, WHERE, DISTINCT, ORDER BY, LIMIT' },
  { tier: '2 · Summarize', week: 'Tier 2 ≈ week 2', concepts: 'Aggregates, GROUP BY, HAVING' },
  { tier: '3 · Combine', week: 'Tier 3 ≈ week 3-4', concepts: 'JOINs, Subqueries, CTEs, Set Ops' },
  { tier: '4 · Analyze', week: 'Tier 4 ≈ week 5+', concepts: 'CASE, String/Date fns, NULLs, Window fns' }
];

const modules: TopicModule[] = [
  {
    id: 'select-where',
    sheet: 'SHEET 02 / 13',
    tier: 'TIER 1 · READ',
    title: 'SELECT',
    accent: '& WHERE',
    summary: 'SELECT chooses which columns come back; WHERE filters which rows qualify, evaluated row-by-row before any grouping.',
    chipsTitle: 'SYNTAX & OPERATORS',
    chips: ['= != < > <= >=', 'AND · OR · NOT', 'BETWEEN a AND b', 'IN (...)', "LIKE 'a%'", 'IS NULL'],
    callout: {
      kind: 'warn',
      label: 'NOTE',
      text: 'Use col IN (1, 2, 3) instead of chained ORs. Use BETWEEN for inclusive ranges. Wildcards: % = any chars, _ = one char.'
    },
    windows: [
      {
        filename: 'query.sql',
        caption: 'EXAMPLE: FILTER EMPLOYEES',
        code: `SELECT name, salary
FROM   employees
WHERE  dept_id IN (2, 3)
  AND  salary > 60000
  AND  name LIKE 'A%';`
      }
    ],
    questions: [
      'Return employees hired in 2023 whose salary is between 50k and 90k.',
      'Find all customers whose city is not London or Paris (watch how NULL cities behave).',
      'Explain the difference between WHERE x != 5 and WHERE x <> 5. Are they identical?',
      "Why does WHERE name LIKE '%son' prevent an index from being used?",
      'Retrieve names containing exactly a 4-letter first word using LIKE patterns.'
    ]
  },
  {
    id: 'distinct-order-limit',
    sheet: 'SHEET 03 / 13',
    tier: 'TIER 1 · READ',
    title: 'DISTINCT · ORDER BY ·',
    accent: 'LIMIT',
    summary: 'Shape the result set: remove duplicates, sort deterministically, and page through rows. Dedupes across all selected columns, not just the first.',
    callout: {
      kind: 'warn',
      label: 'WARN',
      text: 'LIMIT without ORDER BY is non-deterministic. Always pair them. Dialects differ: LIMIT n (PostgreSQL/MySQL) vs TOP n (SQL Server) vs FETCH FIRST n ROWS ONLY (ANSI/Oracle).'
    },
    windows: [
      {
        filename: 'sort.sql',
        caption: 'ORDER BY: SORTING',
        code: `SELECT name, salary
FROM   employees
ORDER  BY salary DESC,
          name ASC;  -- tie-break`
      },
      {
        filename: 'page.sql',
        caption: 'LIMIT / OFFSET: PAGING',
        code: `-- page 2, 10 rows per page
SELECT * FROM orders
ORDER  BY order_date DESC
LIMIT  10 OFFSET 10;`
      }
    ],
    questions: [
      'Return the 5 most recent orders. What breaks if two orders share the same timestamp?',
      'List every distinct city customers live in, sorted alphabetically.',
      'Does SELECT DISTINCT a, b dedupe on a only or on the pair? Prove it.',
      'Fetch rows 21-30 of a result ordered by salary (implement pagination).',
      'Sort employees by department ascending, then salary descending in one query.'
    ]
  },
  {
    id: 'aggregates-group-by',
    sheet: 'SHEET 04 / 13',
    tier: 'TIER 2 · SUMMARIZE',
    title: 'Aggregates &',
    accent: 'GROUP BY',
    summary: 'Aggregate functions collapse many rows into one number. GROUP BY runs that collapse once per group.',
    chipsTitle: 'THE FIVE CORE FUNCTIONS',
    chips: ['COUNT(*) rows', 'COUNT(col) non-NULL', 'SUM()', 'AVG()', 'MIN() / MAX()', 'COUNT(DISTINCT col)'],
    callout: {
      kind: 'rule',
      label: 'RULE',
      text: 'Every column in SELECT must be either inside an aggregate or listed in GROUP BY. COUNT(*) counts NULLs while COUNT(col) and AVG() skip NULLs.'
    },
    windows: [
      {
        filename: 'agg.sql',
        caption: 'EXAMPLE: HEADCOUNT & PAY PER DEPT',
        code: `SELECT dept_id,
       COUNT(*)           AS headcount,
       ROUND(AVG(salary)) AS avg_pay
FROM   employees
GROUP  BY dept_id;`
      }
    ],
    questions: [
      'Count employees per department, including departments with zero (hint: needs a JOIN).',
      'Find the total and average order amount per customer.',
      "What's the difference between COUNT(*), COUNT(1), and COUNT(col)?",
      'Compute the number of distinct cities each sales rep sold to.',
      'Why might AVG(salary) differ from SUM(salary)/COUNT(*)?'
    ]
  },
  {
    id: 'having-joins',
    sheet: 'SHEET 05 / 13',
    tier: 'TIER 2-3 · SUMMARIZE + COMBINE',
    title: 'HAVING &',
    accent: 'JOINs',
    summary: 'HAVING filters groups after aggregation; JOIN stitches rows from multiple tables on a matching key.',
    table: {
      title: 'THE FOUR JOIN TYPES',
      headers: ['Join', 'Keeps'],
      rows: [
        ['INNER', 'Only matching rows in both'],
        ['LEFT', 'All left + matches (NULLs if none)'],
        ['RIGHT', 'All right + matches'],
        ['FULL', 'All rows from both sides']
      ]
    },
    callout: {
      kind: 'warn',
      label: 'WARN',
      text: "Filtering the right table in a LEFT JOIN's WHERE silently turns it into an INNER JOIN. Put such conditions in the ON clause to preserve unmatched rows."
    },
    windows: [
      {
        filename: 'having.sql',
        caption: 'HAVING VS WHERE',
        code: `SELECT dept_id, COUNT(*) AS n
FROM   employees
WHERE  salary > 40000  -- filters ROWS (pre-group)
GROUP  BY dept_id
HAVING COUNT(*) > 5;   -- filters GROUPS (post-group)`
      },
      {
        filename: 'join.sql',
        caption: 'LEFT JOIN EXAMPLE',
        code: `SELECT e.name, d.name AS dept
FROM   employees e
LEFT   JOIN departments d
         ON e.dept_id = d.id;`
      }
    ],
    questions: [
      'Departments with more than 5 employees earning above 40k.',
      'List all customers and their orders, keeping customers who never ordered.',
      "Rewrite a query so a LEFT JOIN filter doesn't collapse into an INNER JOIN.",
      'When would you use FULL OUTER JOIN in practice? Emulate it in MySQL.',
      'Explain why a many-to-many JOIN can inflate SUM() results (fan-out).'
    ]
  },
  {
    id: 'subqueries-ctes',
    sheet: 'SHEET 06 / 13',
    tier: 'TIER 3 · COMBINE',
    title: 'Subqueries &',
    accent: 'CTEs',
    summary: 'A subquery is a query inside a query. A CTE (WITH) is a named, readable subquery you can reference like a temp table.',
    chipsTitle: 'SUBQUERY PATTERNS',
    chips: ['IN / NOT IN', 'EXISTS / NOT EXISTS', 'scalar ='],
    callout: {
      kind: 'tip',
      label: 'TIP',
      text: 'Prefer EXISTS over IN for subqueries that can return NULLs: NOT IN (...NULL...) returns zero rows, a classic silent bug. CTEs also enable recursion (WITH RECURSIVE).'
    },
    windows: [
      {
        filename: 'subquery.sql',
        caption: 'SUBQUERY: INLINE & CORRELATED',
        code: `-- employees paid above avg
SELECT name, salary
FROM   employees
WHERE  salary > (
  SELECT AVG(salary)
  FROM   employees
);`
      },
      {
        filename: 'cte.sql',
        caption: 'CTE: THE READABLE WAY',
        code: `WITH dept_avg AS (
  SELECT dept_id,
         AVG(salary) AS a
  FROM   employees
  GROUP  BY dept_id
)
SELECT e.name
FROM   employees e
JOIN   dept_avg d ON e.dept_id = d.dept_id
WHERE  e.salary > d.a;`
      }
    ],
    questions: [
      "Find employees who earn more than their department's average salary.",
      'Rewrite a correlated subquery as a JOIN. Which does the planner prefer?',
      'Why can NOT IN with a NULL in the list return no rows? Fix it with NOT EXISTS.',
      "Use a recursive CTE to list an employee's full management chain.",
      'Generate a date series (Jan 1-31) using WITH RECURSIVE.'
    ]
  },
  {
    id: 'case-strings',
    sheet: 'SHEET 07 / 13',
    tier: 'TIER 4 · ANALYZE',
    title: 'CASE WHEN &',
    accent: 'String Functions',
    summary: "CASE is SQL's if/else: it powers bucketing, conditional aggregation, and pivots. String functions clean and reshape text.",
    chipsTitle: 'STRING FUNCTIONS',
    chips: ['CONCAT(a,b)', 'UPPER / LOWER', 'LENGTH()', 'SUBSTRING(s,p,n)', 'TRIM()', 'REPLACE(s,a,b)', 'LEFT / RIGHT', 'POSITION / INSTR'],
    windows: [
      {
        filename: 'case.sql',
        caption: 'CASE: CONDITIONAL LOGIC & PIVOT',
        code: `SELECT name,
  CASE WHEN salary >= 100000 THEN 'Senior'
       WHEN salary >= 60000  THEN 'Mid'
       ELSE 'Junior' END AS band
FROM employees;

-- conditional aggregation (pivot)
SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END)`
      },
      {
        filename: 'string.sql',
        caption: 'TITLE CASE EXAMPLE',
        code: `SELECT UPPER(LEFT(name, 1)) ||
       SUBSTRING(name FROM 2) AS cap
FROM   customers;`
      }
    ],
    questions: [
      'Bucket employees into Senior / Mid / Junior salary bands and count each.',
      'Pivot monthly sales into columns (Jan, Feb, Mar) using CASE + SUM.',
      'Extract the domain from an email address (everything after @).',
      'Capitalize the first letter of every customer name.',
      'Count how many product names contain the word "Pro".'
    ]
  },
  {
    id: 'dates-nulls',
    sheet: 'SHEET 08 / 13',
    tier: 'TIER 4 · ANALYZE',
    title: 'Date Functions &',
    accent: 'NULL Handling',
    summary: 'Dates drive every time-series report. NULLs represent unknown values, break equality comparisons, and are skipped by column aggregates.',
    chipsTitle: 'DATE & NULL FUNCTIONS',
    chips: ['NOW() / CURRENT_DATE', "DATE_TRUNC('month', d)", 'EXTRACT(YEAR FROM d)', 'DATEDIFF / AGE', 'IS NULL / IS NOT NULL', 'COALESCE(a, b, c)', 'NULLIF(a, b)'],
    callout: {
      kind: 'warn',
      label: 'WARN',
      text: 'NULL = NULL is not TRUE, it is UNKNOWN. Use IS NULL. And NULLIF(x, 0) is the standard guard against divide-by-zero.'
    },
    windows: [
      {
        filename: 'date.sql',
        caption: 'REVENUE PER MONTH',
        code: `SELECT DATE_TRUNC('month', order_date) AS mth,
       SUM(amount) AS rev
FROM   orders
GROUP  BY 1
ORDER  BY 1;`
      },
      {
        filename: 'null.sql',
        caption: 'SAFE NULL DEFAULTS & DIVISION',
        code: `SELECT name,
       COALESCE(phone, 'N/A') AS phone,
       amount / NULLIF(qty, 0) AS unit
FROM   orders;`
      }
    ],
    questions: [
      'Compute total revenue per calendar month for the last 12 months.',
      'Find customers with no phone number and replace NULL with "N/A".',
      "Calculate each employee's tenure in years from hire_date.",
      'Why does SUM(col) ignore NULLs but SUM(col)/COUNT(*) may mislead?',
      'Safely divide two columns where the denominator can be zero.'
    ]
  },
  {
    id: 'set-window-functions',
    sheet: 'SHEET 09 / 13',
    tier: 'TIER 4 · ANALYZE',
    title: 'Set Operations &',
    accent: 'Window Functions',
    summary: 'Set ops stack result sets vertically. Window functions compute across rows without collapsing them, which makes them essential for ranking and running totals.',
    table: {
      title: 'SET OPERATIONS',
      headers: ['Operator', 'Behavior'],
      rows: [
        ['UNION', 'Combine + remove duplicates'],
        ['UNION ALL', 'Combine, keep duplicates (faster)'],
        ['INTERSECT', 'Rows in both queries'],
        ['EXCEPT / MINUS', 'In first, not in second']
      ]
    },
    chipsTitle: 'WINDOW FUNCTIONS',
    chips: ['ROW_NUMBER()', 'RANK / DENSE_RANK', 'LAG / LEAD', 'NTILE(n)', 'SUM() OVER: running total', 'FIRST_VALUE / LAST_VALUE'],
    callout: {
      kind: 'tip',
      label: 'TIP',
      text: 'LAG/LEAD unlock period-over-period math (MoM, YoY). Window functions run after WHERE/GROUP BY, so wrap the query in a CTE before filtering on them.'
    },
    windows: [
      {
        filename: 'window.sql',
        caption: 'WINDOW FUNCTIONS: THE ANATOMY',
        code: `-- RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)
--  ^function      ^reset per group      ^ranking basis

SELECT name, dept_id, salary,
       ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn,
       RANK()       OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk,
       SUM(salary)  OVER (PARTITION BY dept_id)                      AS dept_total
FROM   employees;`
      }
    ],
    questions: [
      'Rank employees by salary within each dept (handle ties 3 ways).',
      'Compute a running total of daily sales.',
      'Get month-over-month revenue growth using LAG.',
      'Combine two tables of email leads, deduping with UNION.',
      'Find the top 3 earners per department using ROW_NUMBER in a CTE.'
    ]
  }
];

const patternPlaybooks: Array<{ group: string; title: string; filename: string; code: string }> = [
  {
    group: 'Ranking & Relationships',
    title: 'NTH HIGHEST SALARY',
    filename: 'nth_salary.sql',
    code: `-- 2nd highest, ties handled
SELECT MAX(salary)
FROM   employees
WHERE  salary < (
  SELECT MAX(salary) FROM employees
);
-- generic Nth via window:
-- DENSE_RANK() OVER (ORDER BY salary DESC) = N`
  },
  {
    group: 'Ranking & Relationships',
    title: 'TOP K / TOP N PER GROUP',
    filename: 'top_n_group.sql',
    code: `WITH r AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY dept_id
    ORDER BY salary DESC
  ) AS rn
  FROM employees
)
SELECT * FROM r WHERE rn <= 3;`
  },
  {
    group: 'Ranking & Relationships',
    title: 'EMPLOYEES VS MANAGERS (SELF JOIN)',
    filename: 'self_join.sql',
    code: `-- earn more than their manager
SELECT e.name
FROM   employees e
JOIN   employees m
  ON   e.manager_id = m.id
WHERE  e.salary > m.salary;`
  },
  {
    group: 'Ranking & Relationships',
    title: 'CUSTOMERS WITHOUT ORDERS',
    filename: 'anti_join.sql',
    code: `SELECT c.name
FROM   customers c
LEFT   JOIN orders o
         ON o.customer_id = c.id
WHERE  o.id IS NULL; -- anti-join`
  },
  {
    group: 'Ranking & Relationships',
    title: 'FIND & DELETE DUPLICATES',
    filename: 'dupes.sql',
    code: `SELECT email, COUNT(*)
FROM   users
GROUP  BY email
HAVING COUNT(*) > 1;
-- keep lowest id, delete rest via ROW_NUMBER`
  },
  {
    group: 'Ranking & Relationships',
    title: 'MISSING RECORDS (GAPS)',
    filename: 'gaps.sql',
    code: `-- ids present in calendar, missing in log
SELECT d.dt
FROM   calendar d
LEFT   JOIN logins l ON l.dt = d.dt
WHERE  l.dt IS NULL;`
  },
  {
    group: 'Time Series & Analytics',
    title: 'RUNNING TOTAL',
    filename: 'running_total.sql',
    code: `SELECT order_date, amount,
       SUM(amount) OVER (
         ORDER BY order_date
         ROWS UNBOUNDED PRECEDING
       ) AS running_total
FROM   orders;`
  },
  {
    group: 'Time Series & Analytics',
    title: 'MONTHLY SALES ROLLUP',
    filename: 'monthly.sql',
    code: `SELECT DATE_TRUNC('month', order_date) AS mth,
       SUM(amount) AS revenue,
       COUNT(*)    AS orders
FROM   orders
GROUP  BY 1
ORDER  BY 1;`
  },
  {
    group: 'Time Series & Analytics',
    title: 'YEAR-OVER-YEAR COMPARISON',
    filename: 'yoy.sql',
    code: `WITH m AS (
  SELECT EXTRACT(YEAR FROM order_date) AS y,
         SUM(amount) AS rev
  FROM   orders
  GROUP  BY 1
)
SELECT y, rev,
       LAG(rev) OVER (ORDER BY y) AS prev,
       ROUND(100.0 * (rev - LAG(rev) OVER (ORDER BY y))
             / LAG(rev) OVER (ORDER BY y), 1) AS yoy_pct
FROM   m;`
  },
  {
    group: 'Time Series & Analytics',
    title: 'CONSECUTIVE DATES (STREAKS)',
    filename: 'streaks.sql',
    code: `-- gaps-and-islands: subtract row_number
SELECT user_id,
       login_date - ROW_NUMBER() OVER (
         PARTITION BY user_id
         ORDER BY login_date
       ) * INTERVAL '1 day' AS grp
FROM   logins;
-- equal grp = consecutive run`
  }
];

const top6Bugs = [
  '1. NOT IN with NULLs returns nothing; use NOT EXISTS.',
  "2. WHERE filter on a LEFT JOIN's right table turns it into an INNER JOIN.",
  '3. COUNT(col) silently skips NULLs.',
  '4. LIMIT without ORDER BY returns arbitrary row ordering.',
  '5. SELECT columns not in GROUP BY.',
  '6. Integer division (5 / 2 = 2); cast to decimal first.'
];

const checklistItems = [
  'Recite the logical execution order of a query',
  'Explain WHERE vs HAVING with an example',
  'Write all four JOIN types and their result sets',
  'Solve customers-without-orders (anti-join)',
  'Find & delete duplicate rows',
  'Nth highest salary (subquery + window)',
  'Top N per group with ROW_NUMBER',
  'Self-join: employees vs managers',
  'Running total with SUM() OVER',
  'Month-over-month & YoY growth with LAG',
  'Rank three ways and know the difference',
  'Handle NULLs: COALESCE, NULLIF, NOT EXISTS',
  'Pivot rows to columns with CASE + SUM',
  'UNION vs UNION ALL trade-off',
  'Bucket values with CASE WHEN',
  'Consecutive dates / gaps-and-islands'
];

function SqlCodeBlock({ filename, code, caption }: CodeWindow) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  }

  return (
    <div className="sql-code-wrap">
      {caption && <span className="sql-code-caption">{caption}</span>}
      <div className="sql-code-window">
        <div className="sql-code-head">
          <div className="sql-traffic" aria-hidden="true"><i/><i/><i/></div>
          <span>{filename}</span>
          <button type="button" className="sql-copy-btn" onClick={copy}>
            {copied ? <><Check size={12}/>Copied</> : <><Copy size={12}/>Copy</>}
          </button>
        </div>
        <pre><code>{code}</code></pre>
      </div>
    </div>
  );
}

export default function SqlGuide() {
  const [tab, setTab] = useState<'all' | 'roadmap' | 'concepts' | 'patterns' | 'decision' | 'checklist'>('all');
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState<string[]>(() => JSON.parse(loadUserValue('sqlChecklist', '[]')));
  const [solvedQs, setSolvedQs] = useState<string[]>(() => JSON.parse(loadUserValue('sqlPracticeQs', '[]')));

  function toggleChecklist(item: string) {
    const next = checked.includes(item) ? checked.filter(x => x !== item) : [...checked, item];
    setChecked(next);
    saveUserValue('sqlChecklist', JSON.stringify(next));
  }

  function toggleQuestion(id: string) {
    const next = solvedQs.includes(id) ? solvedQs.filter(x => x !== id) : [...solvedQs, id];
    setSolvedQs(next);
    saveUserValue('sqlPracticeQs', JSON.stringify(next));
  }

  const query = search.trim().toLowerCase();
  const visibleModules = useMemo(() => modules.filter(m =>
    !query || (m.title + ' ' + m.accent + ' ' + m.summary + ' ' + m.questions.join(' ')).toLowerCase().includes(query)
  ), [query]);
  const visiblePatterns = useMemo(() => patternPlaybooks.filter(p =>
    !query || (p.title + ' ' + p.group + ' ' + p.code).toLowerCase().includes(query)
  ), [query]);

  const showSection = (name: typeof tab) => tab === 'all' || tab === name;
  const totalSqlQuestions = modules.reduce((sum, mod) => sum + mod.questions.length, 0);
  const siteUrl = getSiteUrl();

  usePageSeo({
    title: 'SQL Queries in Depth | CodePrepX Field Guide',
    description: `Master SQL interview queries on CodePrepX: logical execution order, JOIN types, subqueries, CTEs, NULL handling, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD), and ${totalSqlQuestions} practice questions.`,
    path: '/student/sql',
    ogType: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: 'SQL Queries in Depth: Interview Field Guide',
        description: 'Structured guide covering SQL logical execution order, SELECT/WHERE, GROUP BY/HAVING, JOINs, CTEs, CASE, NULLs, and window functions.',
        url: `${siteUrl}/student/sql`,
        author: { '@type': 'Organization', name: 'CodePrepX', url: `${siteUrl}/` },
        publisher: { '@type': 'Organization', name: 'CodePrepX', url: `${siteUrl}/` },
        proficiencyLevel: 'Beginner to Interview Level'
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the logical execution order of a SQL query?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'SQL engines evaluate clauses in this logical order: 1. FROM / JOIN, 2. WHERE, 3. GROUP BY, 4. HAVING, 5. SELECT, 6. DISTINCT, 7. ORDER BY, 8. LIMIT / OFFSET. This explains why SELECT aliases cannot be used in WHERE but can be used in ORDER BY.'
            }
          },
          {
            '@type': 'Question',
            name: 'What is the difference between WHERE and HAVING in SQL?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'WHERE filters individual rows before GROUP BY runs and cannot use aggregate functions. HAVING filters collapsed groups after GROUP BY runs and can evaluate aggregate functions like COUNT(*) or SUM().'
            }
          },
          {
            '@type': 'Question',
            name: 'What is the difference between ROW_NUMBER, RANK, and DENSE_RANK?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ROW_NUMBER assigns unique sequential integers with no ties. RANK assigns equal rank to tied rows and leaves gaps after ties (1, 2, 2, 4). DENSE_RANK assigns equal rank to tied rows with no gaps (1, 2, 2, 3).'
            }
          },
          {
            '@type': 'Question',
            name: 'Why can filtering the right table in a LEFT JOIN WHERE clause break the outer join?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Unmatched left rows have NULL values for right-table columns. A WHERE condition on the right table discards those NULL rows, turning the LEFT JOIN into an INNER JOIN. Move the right-table filter into the ON clause to keep unmatched left rows.'
            }
          },
          {
            '@type': 'Question',
            name: 'Why does NOT IN fail when the subquery contains NULL?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Comparing any value with NULL evaluates to UNKNOWN rather than TRUE, causing NOT IN (a, b, NULL) to return zero rows. Use NOT EXISTS or filter out NULLs inside the subquery.'
            }
          }
        ]
      }
    ]
  });

  return (
    <div className="sql-guide">
      <section className="sql-hero">
        <div className="sql-hero-pill"><span className="live-dot"/>SQL REFERENCE GUIDE</div>
        <div className="sql-hero-grid">
          <div>
            <h1>SQL Queries <span>in Depth</span></h1>
            <p className="sql-hero-kicker">BASICS TO INTERVIEW LEVEL</p>
            <p className="sql-hero-sub">
              A structured reference through core SQL query concepts tested in technical interviews:
              execution order, joins, CTEs, window functions, interview patterns, and {totalSqlQuestions} practice questions.
            </p>
            <div className="sql-stat-pills">
              <span><b>{modules.length}</b> core modules</span>
              <span><b>{patternPlaybooks.length}</b> query patterns</span>
              <span><b>{totalSqlQuestions}</b> practice Qs</span>
              <span><b>{checked.length}/{checklistItems.length}</b> checklist</span>
            </div>
            <div className="sql-hero-actions">
              <a className="primary-button" href="https://leetcode.com/studyplan/top-sql-50/" target="_blank" rel="noreferrer">
                Practice Top SQL 50 <ExternalLink size={14}/>
              </a>
              <button type="button" className="outline-button" onClick={() => window.print()}>
                <Printer size={14}/> Print / Save PDF
              </button>
            </div>
          </div>
          <SqlCodeBlock filename="~/interview-prep.sql" code={heroCode}/>
        </div>
      </section>

      <div className="sql-toolbar">
        <div className="sql-tabs" role="tablist" aria-label="SQL guide sections">
          {[
            ['all', 'All sheets'],
            ['roadmap', '01 Roadmap'],
            ['concepts', '02-09 Core SQL'],
            ['patterns', '10-11 Patterns'],
            ['decision', '12 Decision guide'],
            ['checklist', '13 Checklist']
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={'sql-tab ' + (tab === id ? 'active' : '')}
              onClick={() => setTab(id as typeof tab)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="sheet-search sql-search">
          <Search size={15}/>
          <input placeholder="Filter topics, patterns, questions..." value={search} onChange={e => setSearch(e.target.value)}/>
        </label>
      </div>

      {showSection('roadmap') && (
        <section className="sql-section">
          <div className="sql-section-head">
            <span className="eyebrow">SHEET 01 · START HERE</span>
            <h2>The SQL Learning <span>Roadmap</span></h2>
            <p className="muted">Learn in the order the query engine actually evaluates clauses. Each stage unlocks the next.</p>
          </div>
          <SqlCodeBlock filename="logical order of evaluation" caption="EXECUTION ORDER: HOW SQL REALLY RUNS" code={executionOrderCode}/>
          <div className="sql-callout tip">
            <b>TIP</b>
            <span>This explains why you cannot use a SELECT alias in WHERE, while ORDER BY can reference it.</span>
          </div>
          <div className="sql-roadmap-grid">
            <div className="sql-table-card">
              <h3>THE 4 TIERS: WHAT TO MASTER, IN ORDER</h3>
              <table className="sql-table">
                <thead><tr><th>Tier</th><th>Concepts</th></tr></thead>
                <tbody>
                  {tiers.map(row => (
                    <tr key={row.tier}>
                      <td><b className="sql-tier-name">{row.tier}</b><small>{row.week}</small></td>
                      <td>{row.concepts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sql-callout rule">
              <b>RULE OF THUMB</b>
              <span>Master GROUP BY and JOINs before moving to window functions. Most interview queries combine Tiers 2-3, and window functions handle ranking and period comparisons.</span>
            </div>
          </div>
          <SqlCodeBlock filename="schema.sql" caption="SAMPLE SCHEMA USED ACROSS THIS GUIDE" code={sampleSchemaCode}/>
        </section>
      )}

      {showSection('concepts') && (
        <section className="sql-section">
          <div className="sql-section-head">
            <span className="eyebrow">SHEETS 02-09 · CORE CONCEPTS</span>
            <h2>From Filtering to <span>Window Functions</span></h2>
          </div>
          <div className="sql-module-list">
            {visibleModules.map(mod => (
              <article className="sql-module-card" key={mod.id}>
                <div className="sql-module-top">
                  <span className="sql-tier-pill">{mod.tier}</span>
                  <span className="sql-sheet-num">{mod.sheet}</span>
                </div>
                <h3>{mod.title} <span>{mod.accent}</span></h3>
                <p className="sql-module-summary">{mod.summary}</p>
                {mod.chips && (
                  <div className="sql-chips-block">
                    {mod.chipsTitle && <small>{mod.chipsTitle}</small>}
                    <div className="sql-chips">{mod.chips.map(chip => <code key={chip}>{chip}</code>)}</div>
                  </div>
                )}
                {mod.table && (
                  <div className="sql-table-card">
                    <h3>{mod.table.title}</h3>
                    <table className="sql-table">
                      <thead><tr>{mod.table.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
                      <tbody>{mod.table.rows.map((r, i) => <tr key={i}><td><b>{r[0]}</b></td><td>{r[1]}</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
                <div className={'sql-windows-grid ' + (mod.windows.length > 1 ? 'two' : '')}>
                  {mod.windows.map(win => <SqlCodeBlock key={win.filename} {...win}/>)}
                </div>
                {mod.callout && (
                  <div className={'sql-callout ' + mod.callout.kind}>
                    <b>{mod.callout.label}</b>
                    <span>{mod.callout.text}</span>
                  </div>
                )}
                <div className="sql-questions">
                  <span className="sql-questions-label"><Code2 size={13}/> PRACTICE: INTERVIEW QUESTIONS</span>
                  {mod.questions.map((question, idx) => {
                    const qKey = `${mod.id}-q${idx + 1}`;
                    const done = solvedQs.includes(qKey);
                    return (
                      <button type="button" key={qKey} className={'sql-q-row ' + (done ? 'done' : '')} onClick={() => toggleQuestion(qKey)}>
                        <span className="sql-q-badge">{done ? <Check size={12}/> : `Q${idx + 1}`}</span>
                        <span>{question}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
            {visibleModules.length === 0 && <p className="muted">No core topics matched &ldquo;{search}&rdquo;.</p>}
          </div>
        </section>
      )}

      {showSection('patterns') && (
        <section className="sql-section">
          <div className="sql-section-head">
            <span className="eyebrow">SHEETS 10-11 · MUST-KNOW PATTERNS</span>
            <h2>Interview Patterns <span>Playbook</span></h2>
            <p className="muted">Memorize the query shape, not the exact column names.</p>
          </div>
          <div className="sql-patterns-grid">
            {visiblePatterns.map(pat => (
              <article className="sql-pattern-card" key={pat.filename}>
                <small>{pat.group}</small>
                <SqlCodeBlock filename={pat.filename} caption={pat.title} code={pat.code}/>
              </article>
            ))}
          </div>
          <div className="sql-table-card sql-rankings-card">
            <h3>RANKINGS: PICK THE RIGHT FUNCTION</h3>
            <table className="sql-table">
              <thead><tr><th>salary</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th><th>Notes</th></tr></thead>
              <tbody>
                <tr><td>100000</td><td>1</td><td>1</td><td>1</td><td>Unique top row</td></tr>
                <tr><td>90000</td><td>2</td><td>2</td><td>2</td><td>Tie</td></tr>
                <tr><td>90000</td><td>3</td><td>2</td><td>2</td><td>Tie</td></tr>
                <tr><td>80000</td><td>4</td><td>4</td><td>3</td><td>RANK skips 3, DENSE_RANK doesn&apos;t</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {showSection('decision') && (
        <section className="sql-section">
          <div className="sql-section-head">
            <span className="eyebrow">SHEET 12 · DECISION GUIDE</span>
            <h2>Common Mistakes &amp; <span>How to Choose</span></h2>
          </div>
          <div className="sql-decision-grid">
            <div className="sql-table-card">
              <h3>WHERE VS HAVING</h3>
              <table className="sql-table">
                <thead><tr><th>WHERE</th><th>HAVING</th></tr></thead>
                <tbody>
                  <tr><td>Filters rows</td><td>Filters groups</td></tr>
                  <tr><td>Before GROUP BY</td><td>After GROUP BY</td></tr>
                  <tr><td>No aggregates</td><td>Aggregates allowed</td></tr>
                </tbody>
              </table>
            </div>
            <div className="sql-table-card">
              <h3>UNION VS UNION ALL</h3>
              <table className="sql-table">
                <thead><tr><th>UNION</th><th>UNION ALL</th></tr></thead>
                <tbody>
                  <tr><td>Removes dupes</td><td>Keeps dupes</td></tr>
                  <tr><td>Sorts/hashes (slow)</td><td>No dedup (fast)</td></tr>
                  <tr><td>Use when unsure</td><td>Default if no dupes</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="sql-table-card">
            <h3>ROW_NUMBER VS RANK VS DENSE_RANK</h3>
            <table className="sql-table">
              <thead><tr><th>Function</th><th>Ties</th><th>Gaps after ties?</th><th>Use for</th></tr></thead>
              <tbody>
                <tr><td><b>ROW_NUMBER</b></td><td>Broken arbitrarily, always unique</td><td>N/A</td><td>Dedup, exact Top-N, pagination</td></tr>
                <tr><td><b>RANK</b></td><td>Same rank</td><td>Yes (1, 2, 2, 4)</td><td>Leaderboards / Olympic ranking</td></tr>
                <tr><td><b>DENSE_RANK</b></td><td>Same rank</td><td>No (1, 2, 2, 3)</td><td>Nth-highest distinct value</td></tr>
              </tbody>
            </table>
          </div>
          <div className="sql-chips-block">
            <small>JOIN SELECTION CHEAT</small>
            <div className="sql-chips">
              <code>Need matches only → INNER</code>
              <code>Keep all left rows → LEFT</code>
              <code>Rows with NO match → LEFT + IS NULL</code>
              <code>Same table twice → SELF JOIN</code>
              <code>Everything from both → FULL OUTER</code>
            </div>
          </div>
          <div className="sql-callout warn">
            <b>TOP 6 BUGS</b>
            <span>{top6Bugs.join(' ')}</span>
          </div>
        </section>
      )}

      {showSection('checklist') && (
        <section className="sql-section">
          <div className="sql-section-head">
            <span className="eyebrow">SHEET 13 · FINAL PREP</span>
            <h2>The SQL Interview <span>Checklist</span></h2>
            <p className="muted">Can you write each of these from memory in under two minutes? ({checked.length}/{checklistItems.length} checked)</p>
          </div>
          <div className="sql-checklist-grid">
            {checklistItems.map(item => {
              const done = checked.includes(item);
              return (
                <button type="button" key={item} className={'sql-check-item ' + (done ? 'done' : '')} onClick={() => toggleChecklist(item)}>
                  <span className="sql-check-box">{done && <Check size={13}/>}</span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
          <div className="sql-cta-card">
            <Database size={26}/>
            <div>
              <h3>Ready to test your SQL queries?</h3>
              <p>Practice hands-on problems on LeetCode&apos;s Top SQL 50 study plan using every pattern in this guide.</p>
            </div>
            <a className="primary-button" href="https://leetcode.com/studyplan/top-sql-50/" target="_blank" rel="noreferrer">
              Open LeetCode SQL 50 <ExternalLink size={14}/>
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
