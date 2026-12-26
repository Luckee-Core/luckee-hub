'use client';

import { useState } from 'react';
import { listFilterBarStyles } from '@/components/list-filter-bar-styles';
import type { SystemMapProject } from '@/model';
import { useAppDispatch } from '@/store';
import { SystemMapBuilderActions, type SystemMapStructureDraft } from '@/store/builders/systemMapBuilder';
import { deleteSystemMapStructureThunk, saveSystemMapStructureThunk } from '@/store/thunks/system-map';

type StructureEditorProps = {
  draft: SystemMapStructureDraft;
  projects: SystemMapProject[];
};

/** Names a structure and picks its projects. */
export const StructureEditor = ({ draft, projects }: StructureEditorProps) => {
  const dispatch = useAppDispatch();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { id, name, projectIds } = draft;

  const update = (change: Partial<SystemMapStructureDraft>): void => {
    dispatch(SystemMapBuilderActions.setStructureDraft({ ...draft, ...change }));
  };
  const toggle = (projectId: string): void => {
    update({
      projectIds: projectIds.includes(projectId)
        ? projectIds.filter((row) => row !== projectId)
        : [...projectIds, projectId],
    });
  };

  return (
    <form
      aria-label={id ? 'Edit structure' : 'New structure'}
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        void dispatch(saveSystemMapStructureThunk());
      }}
    >
      <div className={styles.row}>
        <input
          autoFocus
          aria-label="Structure name"
          placeholder="Structure name"
          maxLength={60}
          value={name}
          onChange={(event) => update({ name: event.target.value })}
          className={`${listFilterBarStyles.searchInput} ${styles.name}`}
        />
        <button type="submit" disabled={!name.trim() || projectIds.length === 0} className={styles.save}>
          Save structure
        </button>
        <button
          type="button"
          onClick={() => dispatch(SystemMapBuilderActions.setStructureDraft(null))}
          className={styles.button}
        >
          Cancel
        </button>
        <span className={styles.hint}>
          {projectIds.length === 0 ? 'Pick at least one project' : `${projectIds.length} picked`}
        </span>
        {id ? (
          <div className={styles.end}>
            {isConfirmingDelete ? (
              <>
                <span className={styles.hint}>Delete this structure and its layout?</span>
                <button type="button" onClick={() => void dispatch(deleteSystemMapStructureThunk(id))} className={styles.delete}>
                  Yes, delete
                </button>
                <button type="button" onClick={() => setIsConfirmingDelete(false)} className={styles.button}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setIsConfirmingDelete(true)} className={styles.delete}>
                Delete structure
              </button>
            )}
          </div>
        ) : null}
      </div>
      <div className={styles.projects}>
        {projects.map((project) => (
          <label key={project.id} className={styles.project}>
            <input type="checkbox" checked={projectIds.includes(project.id)} onChange={() => toggle(project.id)} />
            <span className={styles.projectName}>{project.name}</span>
          </label>
        ))}
      </div>
    </form>
  );
};

const styles = {
  form: `
    flex flex-col gap-3 rounded-lg border border-gray-300 bg-white p-3 print:hidden
  `,
  row: `
    flex flex-wrap items-center gap-1
  `,
  name: `
    max-w-64
  `,
  button: `
    cursor-pointer rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50
  `,
  save: `
    cursor-pointer rounded border border-blue-600 bg-blue-600 px-2 py-1 text-xs text-white
    disabled:cursor-default disabled:opacity-50
  `,
  delete: `
    cursor-pointer rounded border border-red-300 bg-white px-2 py-1 text-xs text-red-700 hover:bg-red-50
  `,
  hint: `
    px-1 text-xs text-gray-500
  `,
  end: `
    ml-auto flex items-center gap-1
  `,
  projects: `
    grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-3 gap-y-1
  `,
  project: `
    flex min-w-0 cursor-pointer items-center gap-1.5 text-xs text-gray-800
  `,
  projectName: `
    truncate
  `,
};
