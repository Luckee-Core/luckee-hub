'use client';

import { NodeResizer } from '@xyflow/react';
import type { SystemMapGroup } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { changeSystemMapViewThunk } from '@/store/thunks/system-map';
import { EditableText } from '../editable-text';
import { RemoveButton } from '../remove-button';

type GroupNodeProps = {
  data: { group: SystemMapGroup };
  selected: boolean;
};

/** A titled box drawn behind related parts. Dragging it carries what is inside; select it to resize. */
export const GroupNode = ({ data: { group }, selected }: GroupNodeProps) => {
  const dispatch = useAppDispatch();
  const { editingId } = useAppSelector((state) => state.systemMapBuilder);

  const update = (patch: Partial<SystemMapGroup>): void => {
    void dispatch(
      changeSystemMapViewThunk((layout) => ({
        groups: layout.groups.map((row) => (row.id === group.id ? { ...row, ...patch } : row)),
      })),
    );
  };
  const remove = (): void => {
    void dispatch(
      changeSystemMapViewThunk((layout) => ({ groups: layout.groups.filter((row) => row.id !== group.id) })),
    );
  };

  return (
    <div className={styles.group}>
      <NodeResizer
        isVisible={selected}
        handleClassName="size-2.5!"
        minWidth={120}
        minHeight={60}
        onResizeEnd={(_event, { x, y, width, height }) => update({ x, y, width, height })}
      />
      <div className={styles.header}>
        {editingId === group.id ? (
          <EditableText value={group.title} label="Group title" onCommit={(title) => update({ title: title || 'Group' })} />
        ) : (
          <span className={styles.title} onDoubleClick={() => dispatch(SystemMapBuilderActions.setEditing(group.id))}>
            {group.title}
          </span>
        )}
        {selected ? <RemoveButton label="Delete group" onClick={remove} /> : null}
      </div>
    </div>
  );
};

const styles = {
  group: `
    h-full w-full cursor-grab rounded-lg border-2 border-indigo-300 bg-indigo-50/60
  `,
  header: `
    flex items-center gap-1.5 px-2.5 py-1.5
  `,
  title: `
    text-xs font-semibold text-indigo-900
  `,
};
