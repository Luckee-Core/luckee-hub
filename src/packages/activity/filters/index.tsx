'use client';

import { listFilterBarStyles } from '@/components/list-filter-bar-styles';
import type { ActivityKind } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { ActivityBuilderActions } from '@/store/builders/activityBuilder';
import { KIND_LABELS } from '../kind-labels';

type ActivityFiltersProps = {
  hiddenBackgroundCount: number;
};

/** Kind, slow only, failures only, and "show background checks" (off by default). */
export const ActivityFilters = ({ hiddenBackgroundCount }: ActivityFiltersProps) => {
  const dispatch = useAppDispatch();
  const { kind, slowOnly, failuresOnly, showBackground } = useAppSelector((state) => state.activityBuilder);

  return (
    <div className={listFilterBarStyles.section}>
      <select
        className={styles.select}
        value={kind}
        onChange={(event) => dispatch(ActivityBuilderActions.setKind(event.target.value as ActivityKind | 'all'))}
        aria-label="Operation kind"
      >
        <option value="all">All operations</option>
        {(Object.keys(KIND_LABELS) as ActivityKind[]).map((value) => (
          <option key={value} value={value}>
            {KIND_LABELS[value]}
          </option>
        ))}
      </select>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={slowOnly}
          onChange={(event) => dispatch(ActivityBuilderActions.setSlowOnly(event.target.checked))}
        />
        Slow only (2s+)
      </label>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={failuresOnly}
          onChange={(event) => dispatch(ActivityBuilderActions.setFailuresOnly(event.target.checked))}
        />
        Failures only
      </label>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={showBackground}
          onChange={(event) => dispatch(ActivityBuilderActions.setShowBackground(event.target.checked))}
        />
        Show background checks
        {!showBackground && hiddenBackgroundCount > 0 ? (
          <span className={styles.hint}>({hiddenBackgroundCount} hidden)</span>
        ) : null}
      </label>
    </div>
  );
};

const styles = {
  select: `
    h-7 rounded border border-gray-300 bg-white px-2 text-xs text-gray-700
    focus:outline-none focus:ring-1 focus:ring-blue-500
  `,
  check: `
    flex cursor-pointer items-center gap-1.5 text-xs text-gray-700
  `,
  hint: `
    text-gray-400
  `,
};
