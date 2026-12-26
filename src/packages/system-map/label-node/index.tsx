'use client';

import type { SystemMapLabel } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { changeSystemMapViewThunk } from '@/store/thunks/system-map';
import { EditableText } from '../editable-text';
import { RemoveButton } from '../remove-button';

type LabelNodeProps = {
  data: { label: SystemMapLabel };
  selected: boolean;
};

/** Free text on the canvas. Double-click to edit; an empty label is removed. */
export const LabelNode = ({ data: { label }, selected }: LabelNodeProps) => {
  const dispatch = useAppDispatch();
  const { editingId } = useAppSelector((state) => state.systemMapBuilder);

  const save = (text: string): void => {
    void dispatch(
      changeSystemMapViewThunk((layout) => ({
        labels: text
          ? layout.labels.map((row) => (row.id === label.id ? { ...row, text } : row))
          : layout.labels.filter((row) => row.id !== label.id),
      })),
    );
  };

  if (editingId === label.id) return <EditableText value={label.text} label="Label text" onCommit={save} />;
  return (
    <div
      className={`${styles.label} ${selected ? styles.selected : ''}`}
      onDoubleClick={() => dispatch(SystemMapBuilderActions.setEditing(label.id))}
    >
      {label.text || 'Empty label'}
      {selected ? <RemoveButton label="Delete label" onClick={() => save('')} /> : null}
    </div>
  );
};

const styles = {
  label: `
    flex cursor-grab items-center gap-1.5 whitespace-nowrap rounded bg-yellow-100 px-2 py-1 text-xs font-medium text-gray-900
  `,
  selected: `
    ring-2 ring-blue-600
  `,
};
