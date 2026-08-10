import { useEffect, useMemo, useState } from 'react';
import { Tooltip } from '../components/Tooltip/Tooltip';
import { VirtualList } from '../components/VirtualList/VirtualList';
import { useDebounce } from '../hooks/useDebounce/useDebounce';
import { useFetch } from '../hooks/useFetch/useFetch';
import { useLocalStorage } from '../hooks/useLocalStorage/useLocalStorage';
import styles from './App.module.css';

type Theme = 'light' | 'dark';
type Post = { id: number; title: string };
type Row = { id: number; label: string };

/** A minimal showcase — one section per utility, no framework, no router. */
export const App = () => {
  const [theme, setTheme] = useLocalStorage<Theme>('demo-theme', 'light');

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  const {
    data: posts,
    loading,
    error,
  } = useFetch<Post[]>('https://jsonplaceholder.typicode.com/posts?_limit=5');

  // 5,000 rows — enough that rendering them all would be visibly slow.
  const rows = useMemo<Row[]>(
    () => Array.from({ length: 5000 }, (_, i) => ({ id: i, label: `Row ${i + 1}` })),
    [],
  );

  // Theme is a document-level concern, so it lives on the root element.
  useEffect(() => {
    document.documentElement.dataset['theme'] = theme;
  }, [theme]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>frontend-patterns</h1>
          <p className={styles.subtitle}>Handbuilt React hooks and components — no UI libraries.</p>
        </div>

        <Tooltip content={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} position="left">
          <button
            className={styles.button}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? 'Dark' : 'Light'} mode
          </button>
        </Tooltip>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>useDebounce</h2>
        <p className={styles.hint}>
          Type quickly — the debounced value settles 300ms after you stop.
        </p>
        <label>
          <span className={styles.hint}>Search</span>
          <input
            className={styles.input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search something…"
          />
        </label>
        <p className={styles.output}>
          Debounced: <span className={styles.value}>{debouncedQuery || '—'}</span>
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>useFetch</h2>
        <p className={styles.hint}>Five posts from a public API, with loading and error states.</p>
        {loading && <p className={styles.output}>Loading…</p>}
        {error && <p className={styles.output}>Error: {error}</p>}
        {posts && (
          <ul>
            {posts.map((post) => (
              <li key={post.id}>{post.title}</li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>useLocalStorage</h2>
        <p className={styles.hint}>
          The theme toggle above persists — reload the page and it survives.
        </p>
        <p className={styles.output}>
          Stored theme: <span className={styles.value}>{theme}</span>
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Tooltip</h2>
        <p className={styles.hint}>Hover or tab to the button. Escape dismisses it.</p>
        <Tooltip content="Copied to clipboard" position="right">
          <button className={styles.button}>Copy</button>
        </Tooltip>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>VirtualList</h2>
        <p className={styles.hint}>
          {rows.length.toLocaleString()} rows, but only the visible handful are in the DOM.
        </p>
        <div className={styles.list}>
          <VirtualList
            items={rows}
            itemHeight={44}
            containerHeight={320}
            renderItem={(row) => <div className={styles.row}>{row.label}</div>}
          />
        </div>
      </section>
    </main>
  );
};
