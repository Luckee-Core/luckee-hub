'use client';

import { listTableStyles } from '@/components/list-table-styles';
import type { FeedRow } from '@/utils/activity';
import { OperationRow } from '../operation-row';

type LiveFeedProps = {
  rows: FeedRow[];
  nowMs: number;
};

const MAX_ROWS = 300;

/** Newest first; in-flight rows tick every second. */
export const LiveFeed = ({ rows, nowMs }: LiveFeedProps) => (
  <div className={listTableStyles.tableWrapper}>
    {rows.length === 0 ? (
      <div className={listTableStyles.emptyState}>
        <p className={listTableStyles.emptyText}>No operations match these filters yet.</p>
      </div>
    ) : (
      <div className={listTableStyles.tableScrollContainer}>
        <table className={listTableStyles.table}>
          <thead>
            <tr>
              <th className={listTableStyles.th}>Operation</th>
              <th className={listTableStyles.th}>Kind</th>
              <th className={listTableStyles.th}>Triggered by</th>
              <th className={listTableStyles.th}>Started</th>
              <th className={listTableStyles.th}>Duration</th>
              <th className={listTableStyles.th}>Status</th>
              <th className={listTableStyles.th}>Hub freeze</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, MAX_ROWS).map((row) => (
              <OperationRow key={row.id} row={row} nowMs={nowMs} />
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
