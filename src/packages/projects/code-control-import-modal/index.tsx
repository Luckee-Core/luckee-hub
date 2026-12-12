'use client';

import { useMemo, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { closeCodeControlImportModalThunk } from '@/store/thunks/code-control-import';
import { listFilterBarStyles } from '@/components/list-filter-bar-styles';
import { CodeControlSystemList } from './list';

export const CodeControlImportModal = () => {
  const dispatch = useAppDispatch();
  const codeControlImportBuilder = useAppSelector((s) => s.codeControlImportBuilder);
  const codeControlSystems = useAppSelector((s) => s.codeControlSystems);
  const [searchTerm, setSearchTerm] = useState('');
  const [hideAdded, setHideAdded] = useState(true);

  const items = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return Object.values(codeControlSystems)
      .filter((item) => !hideAdded || !item.inHub)
      .filter((item) => !term || item.name.toLowerCase().includes(term))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [codeControlSystems, searchTerm, hideAdded]);

  const duplicateNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of Object.values(codeControlSystems)) {
      counts.set(item.name.toLowerCase(), (counts.get(item.name.toLowerCase()) ?? 0) + 1);
    }
    return new Set([...counts].filter(([, count]) => count > 1).map(([name]) => name));
  }, [codeControlSystems]);

  if (!codeControlImportBuilder.modalOpen) {
    return null;
  }

  const { loadStatus, error, message } = codeControlImportBuilder;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="code-control-import-title">
      <div className={styles.card}>
        <div className={styles.header}>
          <div>
            <h2 id="code-control-import-title" className={styles.title}>
              Add from Code Control
            </h2>
            <p className={styles.subtitle}>
              Shows a Code Control project on the hub projects page. &quot;Add &amp; set up&quot; also clones every
              repo and installs dependencies.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close"
            onClick={() => void dispatch(closeCodeControlImportModalThunk())}
          >
            <X className={styles.icon} aria-hidden />
          </button>
        </div>

        <div className={styles.filters}>
          <div className={listFilterBarStyles.searchInputWrapper}>
            <input
              className={listFilterBarStyles.searchInput}
              placeholder="Search Code Control projects"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              autoFocus
            />
          </div>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={hideAdded}
              onChange={(event) => setHideAdded(event.target.checked)}
            />
            Hide projects already in the hub
          </label>
        </div>

        {error ? <p className={styles.error}>{error}</p> : null}
        {message ? <p className={styles.message}>{message}</p> : null}

        <div className={styles.body}>
          {loadStatus === 'loading' ? (
            <p className={styles.loading}>
              <Loader2 className={`${styles.icon} animate-spin`} aria-hidden /> Asking Code Control through the
              gateway…
            </p>
          ) : (
            <CodeControlSystemList items={items} duplicateNames={duplicateNames} />
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: `fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4`,
  card: `
    flex w-full max-w-3xl max-h-[85vh] flex-col rounded-lg border border-gray-300 bg-white shadow-xl
  `,
  header: `flex items-start justify-between gap-4 border-b border-gray-200 p-4`,
  title: `text-base font-semibold text-gray-900`,
  subtitle: `mt-1 text-xs text-gray-500`,
  closeButton: `rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer`,
  icon: `h-4 w-4`,
  filters: `flex flex-wrap items-center gap-3 px-4 pt-3`,
  checkboxLabel: `flex items-center gap-1.5 text-xs text-gray-600`,
  error: `mx-4 mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700`,
  message: `mx-4 mt-3 rounded border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800`,
  body: `min-h-0 flex-1 overflow-y-auto p-4`,
  loading: `flex items-center gap-2 text-sm text-gray-500`,
};
