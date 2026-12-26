'use client';

import { listFilterBarStyles } from '@/components/list-filter-bar-styles';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { fetchSystemMapThunk } from '@/store/thunks/system-map';

type SystemMapToolbarProps = {
  shownCount: number;
};

/** Views (Main, All and the user's structures), map age, Refresh and Save as PDF. */
export const SystemMapToolbar = ({ shownCount }: SystemMapToolbarProps) => {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useAppSelector((state) => state.systemMap);
  const { viewId, structureDraft } = useAppSelector((state) => state.systemMapBuilder);
  const { layout, status } = useAppSelector((state) => state.systemMapLayout);
  const views = [{ id: 'main', name: 'Main' }, { id: 'all', name: 'All' }, ...layout.structures];
  const structure = layout.structures.find((row) => row.id === viewId);
  const isEditingOff = status !== 'ready' || structureDraft !== null;

  return (
    <>
      <div className={`${listFilterBarStyles.section} print:hidden`}>
        <div className={styles.filters} role="group" aria-label="Projects shown">
          {views.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={viewId === id}
              onClick={() => dispatch(SystemMapBuilderActions.setView(id))}
              className={viewId === id ? styles.buttonActive : styles.button}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            disabled={isEditingOff}
            onClick={() => dispatch(SystemMapBuilderActions.setStructureDraft({ id: null, name: '', projectIds: [] }))}
            className={styles.button}
          >
            + New structure
          </button>
        </div>
        {data ? (
          <span className={styles.count}>
            {shownCount} {shownCount === 1 ? 'project' : 'projects'}
          </span>
        ) : null}
        {structure ? (
          <button
            type="button"
            disabled={isEditingOff}
            onClick={() =>
              dispatch(
                SystemMapBuilderActions.setStructureDraft({
                  id: structure.id,
                  name: structure.name,
                  projectIds: structure.projectIds,
                }),
              )
            }
            className={styles.button}
          >
            Edit structure
          </button>
        ) : null}
        <div className={styles.end}>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void dispatch(fetchSystemMapThunk())}
            className={styles.button}
          >
            {isLoading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" disabled={!data} onClick={() => window.print()} className={styles.button}>
            Save as PDF
          </button>
        </div>
      </div>
      {data ? (
        <p className={styles.asOf}>
          Status as of {new Date(data.generatedAt).toLocaleString()} · API dots on the left are this Mac, dots on the right
          are the studio · Connections checked against the code on{' '}
          {data.linksCheckedOn}
        </p>
      ) : null}
    </>
  );
};

const styles = {
  filters: `
    flex flex-wrap gap-1
  `,
  button: `
    cursor-pointer rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50
    disabled:cursor-default disabled:opacity-50
  `,
  buttonActive: `
    cursor-pointer rounded border border-blue-600 bg-blue-600 px-2 py-1 text-xs text-white
  `,
  count: `
    text-xs text-gray-500 tabular-nums
  `,
  end: `
    ml-auto flex gap-1
  `,
  asOf: `
    text-[11px] text-gray-500
  `,
};
