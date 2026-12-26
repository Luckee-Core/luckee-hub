'use client';

import { useRef, type KeyboardEvent } from 'react';
import { useAppDispatch } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';

type EditableTextProps = {
  value: string;
  label: string;
  onCommit: (text: string) => void;
};

/** Text box shown while a label, group title or line label is edited. Enter or clicking away saves, Escape cancels. */
export const EditableText = ({ value, label, onCommit }: EditableTextProps) => {
  const dispatch = useAppDispatch();
  const isDone = useRef(false);

  const finish = (text: string): void => {
    if (isDone.current) return;
    isDone.current = true;
    dispatch(SystemMapBuilderActions.setEditing(null));
    onCommit(text.trim());
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    event.stopPropagation();
    if (event.key === 'Enter') finish(event.currentTarget.value);
    if (event.key === 'Escape') finish(value);
  };

  return (
    <input
      autoFocus
      type="text"
      aria-label={label}
      defaultValue={value}
      maxLength={200}
      placeholder="Type a label"
      onFocus={(event) => event.currentTarget.select()}
      onBlur={(event) => finish(event.currentTarget.value)}
      onKeyDown={handleKeyDown}
      className={styles.input}
    />
  );
};

const styles = {
  input: `
    nodrag nopan nokey w-48 rounded border border-blue-600 bg-white px-1.5 py-0.5 text-xs text-gray-900 outline-none
  `,
};
