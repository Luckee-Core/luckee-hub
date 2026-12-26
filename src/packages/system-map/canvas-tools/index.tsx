'use client';

import { Panel, useReactFlow } from '@xyflow/react';
import { useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { changeSystemMapViewThunk } from '@/store/thunks/system-map';
import { createOpId } from '@/utils/activity';
import { FIT_VIEW } from '../fit-view';
import { useViewLayout } from '../use-view-layout';

type CanvasToolsProps = {
  canEdit: boolean;
};

/** Add label, add group, reset, and whether the arrangement is saved. */
export const CanvasTools = ({ canEdit }: CanvasToolsProps) => {
  const dispatch = useAppDispatch();
  const { screenToFlowPosition, fitView } = useReactFlow();
  const layout = useViewLayout();
  const { status, saveStatus, error } = useAppSelector((state) => state.systemMapLayout);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  /** Middle of what is on screen, shifted a little for each item so new ones do not stack exactly. */
  const getCenter = (count: number): { x: number; y: number } => {
    const box = panel.current?.closest('.react-flow')?.getBoundingClientRect();
    const center = screenToFlowPosition({
      x: (box?.left ?? 0) + (box?.width ?? 0) / 2,
      y: (box?.top ?? 0) + (box?.height ?? 0) / 2,
    });
    const shift = (count % 6) * 24;
    return { x: center.x + shift, y: center.y + shift };
  };
  const addLabel = (): void => {
    const id = `label-${createOpId()}`;
    const { x, y } = getCenter(layout.labels.length);
    dispatch(SystemMapBuilderActions.setEditing(id));
    void dispatch(changeSystemMapViewThunk((current) => ({ labels: [...current.labels, { id, text: '', x, y }] })));
  };
  const addGroup = (): void => {
    const id = `group-${createOpId()}`;
    const { x, y } = getCenter(layout.groups.length);
    const group = { id, title: 'Group', x: x - 280, y: y - 110, width: 560, height: 220 };
    dispatch(SystemMapBuilderActions.setEditing(id));
    void dispatch(changeSystemMapViewThunk((current) => ({ groups: [...current.groups, group] })));
  };
  const resetPositions = (): void => {
    setIsConfirmingReset(false);
    void dispatch(changeSystemMapViewThunk(() => ({ positions: {} })));
    requestAnimationFrame(() => void fitView({ ...FIT_VIEW, duration: 300 }));
  };

  return (
    <Panel position="top-left">
      <div ref={panel} className={styles.panel}>
        <button type="button" disabled={!canEdit} onClick={addLabel} className={styles.button}>
          Add label
        </button>
        <button type="button" disabled={!canEdit} onClick={addGroup} className={styles.button}>
          Add group
        </button>
        {isConfirmingReset ? (
          <>
            <span className={styles.status}>Put every box back?</span>
            <button type="button" onClick={resetPositions} className={styles.button}>
              Yes, reset
            </button>
            <button type="button" onClick={() => setIsConfirmingReset(false)} className={styles.button}>
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={!canEdit || Object.keys(layout.positions).length === 0}
            onClick={() => setIsConfirmingReset(true)}
            className={styles.button}
          >
            Reset layout
          </button>
        )}
        <span role="status" className={status === 'failed' || saveStatus === 'failed' ? styles.problem : styles.status}>
          {status === 'loading' ? 'Loading layout…' : null}
          {status === 'failed' ? `Layout not loaded, so editing is off: ${error}` : null}
          {status === 'ready' && saveStatus === 'saving' ? 'Saving…' : null}
          {status === 'ready' && saveStatus === 'saved' ? 'Saved' : null}
          {status === 'ready' && saveStatus === 'failed' ? `Not saved: ${error}` : null}
        </span>
        {saveStatus === 'failed' ? (
          <button type="button" onClick={() => void dispatch(changeSystemMapViewThunk(() => ({})))} className={styles.button}>
            Try again
          </button>
        ) : null}
      </div>
    </Panel>
  );
};

const styles = {
  panel: `
    flex flex-wrap items-center gap-1 rounded border border-gray-300 bg-white p-1
  `,
  button: `
    cursor-pointer rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50
    disabled:cursor-default disabled:opacity-50
  `,
  status: `
    px-1 text-[11px] text-gray-500
  `,
  problem: `
    px-1 text-[11px] text-red-700
  `,
};
