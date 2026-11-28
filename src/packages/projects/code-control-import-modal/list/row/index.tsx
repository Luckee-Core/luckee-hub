'use client';

import { Loader2 } from 'lucide-react';
import type { CodeControlCatalogItem } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { importCodeControlSystemThunk } from '@/store/thunks/code-control-import';
import { listTableStyles } from '@/components/list-table-styles';

type CodeControlSystemRowProps = {
  item: CodeControlCatalogItem;
  showId: boolean;
};

export const CodeControlSystemRow = ({ item, showId }: CodeControlSystemRowProps) => {
  const dispatch = useAppDispatch();
  const codeControlImportBuilder = useAppSelector((s) => s.codeControlImportBuilder);
  const importing = codeControlImportBuilder.importingId === item.softwareSystemId;
  const busy = codeControlImportBuilder.importingId !== null;
  const canImport = item.repoCount > 0;

  return (
    <tr className={styles.row}>
      <td className={listTableStyles.cell}>
        <div className={listTableStyles.cellEmphasis}>
          {item.name}
          {showId ? <span className={styles.id}> · {item.softwareSystemId.slice(0, 8)}</span> : null}
          {!item.isActive ? <span className={styles.inactive}> inactive</span> : null}
        </div>
        {item.description ? <div className={styles.description}>{item.description}</div> : null}
      </td>
      <td className={listTableStyles.cell}>
        {item.repoCount === 0 ? (
          <span className={styles.muted}>none yet</span>
        ) : (
          <span title={item.repoRoles.join(', ')}>
            {item.repoCount} · {item.repoRoles.join(', ')}
          </span>
        )}
      </td>
      <td className={listTableStyles.cell}>
        {item.hubProjectId ? <code className={styles.code}>{item.hubProjectId}</code> : <span className={styles.muted}>—</span>}
      </td>
      <td className={styles.actionsCell}>
        {importing ? (
          <Loader2 className={`${styles.icon} animate-spin`} aria-hidden />
        ) : item.hubProjectId ? (
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={busy || !canImport}
            title="Update repos, ports kept, and migrations from Code Control"
            onClick={() => void dispatch(importCodeControlSystemThunk(item.softwareSystemId))}
          >
            Refresh
          </button>
        ) : (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={busy || !canImport}
              onClick={() => void dispatch(importCodeControlSystemThunk(item.softwareSystemId))}
            >
              Add
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              disabled={busy || !canImport}
              onClick={() =>
                void dispatch(importCodeControlSystemThunk(item.softwareSystemId, { setupAfter: true }))
              }
            >
              Add &amp; set up
            </button>
          </div>
        )}
      </td>
    </tr>
  );
};

const styles = {
  row: `border-b border-gray-200 last:border-b-0`,
  id: `font-mono text-[10px] font-normal text-gray-400`,
  inactive: `text-[10px] font-normal uppercase text-amber-600`,
  description: `mt-0.5 line-clamp-1 text-[11px] text-gray-500`,
  muted: `text-gray-400`,
  code: `font-mono text-[11px] bg-gray-100 px-1 py-0.5 rounded`,
  actionsCell: `px-3 py-2 text-right align-middle whitespace-nowrap`,
  actions: `inline-flex gap-2`,
  icon: `inline h-4 w-4 text-gray-400`,
  secondaryButton: `
    h-7 px-2.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded
    hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50
  `,
  primaryButton: `
    h-7 px-2.5 text-xs font-medium text-white bg-blue-600 rounded
    hover:bg-blue-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50
  `,
};
