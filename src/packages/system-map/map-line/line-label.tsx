'use client';

import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { changeSystemMapViewThunk } from '@/store/thunks/system-map';
import type { MapLine } from '../build-map-graph';
import { EditableText } from '../editable-text';
import { RemoveButton } from '../remove-button';

type LineLabelProps = {
  line: MapLine;
  isSelected: boolean;
};

/** The text on a line. A selected line offers "Add label"; only planned lines can be deleted. */
export const LineLabel = ({ line, isSelected }: LineLabelProps) => {
  const dispatch = useAppDispatch();
  const { editingId } = useAppSelector((state) => state.systemMapBuilder);

  const startEditing = (): void => {
    dispatch(SystemMapBuilderActions.setEditing(line.id));
  };
  const save = (text: string): void => {
    void dispatch(
      changeSystemMapViewThunk((layout) => {
        const lineLabels = { ...layout.lineLabels };
        if (text) lineLabels[line.id] = text;
        else delete lineLabels[line.id];
        return { lineLabels };
      }),
    );
  };
  const remove = (): void => {
    void dispatch(
      changeSystemMapViewThunk((layout) => {
        const lineLabels = { ...layout.lineLabels };
        delete lineLabels[line.id];
        return { lineLabels, plannedLinks: layout.plannedLinks.filter((link) => link.id !== line.id) };
      }),
    );
  };

  if (editingId === line.id) return <EditableText value={line.label} label="Line label" onCommit={save} />;
  if (!line.label && !isSelected) return null;
  return (
    <div className={styles.row}>
      <button
        type="button"
        onClick={isSelected ? startEditing : undefined}
        onDoubleClick={startEditing}
        className={line.label ? styles.text : styles.add}
      >
        {line.label || 'Add label'}
      </button>
      {isSelected && line.kind === 'planned' ? <RemoveButton label="Delete planned line" onClick={remove} /> : null}
    </div>
  );
};

const styles = {
  row: `
    flex items-center gap-1
  `,
  text: `
    cursor-pointer whitespace-nowrap rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px] text-gray-900
  `,
  add: `
    cursor-pointer whitespace-nowrap rounded border border-blue-600 bg-white px-1.5 py-0.5 text-[11px] text-blue-700
  `,
};
