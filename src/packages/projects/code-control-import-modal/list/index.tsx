'use client';

import type { CodeControlCatalogItem } from '@/model';
import { listTableStyles } from '@/components/list-table-styles';
import { CodeControlSystemRow } from './row';

type CodeControlSystemListProps = {
  items: CodeControlCatalogItem[];
  /** Lowercased names shared by more than one system (rows then show a short id). */
  duplicateNames: Set<string>;
};

export const CodeControlSystemList = ({ items, duplicateNames }: CodeControlSystemListProps) => {
  if (items.length === 0) {
    return (
      <div className={listTableStyles.emptyState}>
        <p className={listTableStyles.emptyText}>No Code Control projects match.</p>
      </div>
    );
  }

  return (
    <div className={listTableStyles.tableWrapper}>
      <table className={listTableStyles.table}>
        <thead>
          <tr>
            <th className={listTableStyles.th}>Project</th>
            <th className={listTableStyles.th}>Repos</th>
            <th className={listTableStyles.th}>In hub</th>
            <th className={listTableStyles.th} />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <CodeControlSystemRow
              key={item.softwareSystemId}
              item={item}
              showId={duplicateNames.has(item.name.toLowerCase())}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
