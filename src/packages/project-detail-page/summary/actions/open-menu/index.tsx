'use client';

import { AlertCircle, Check, ChevronDown, Globe, Loader2, SquareTerminal } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { detailPageStyles } from '@/components/detail-page-styles';
import { useAppSelector } from '@/store';
import { useOpenChrome } from '@/packages/projects/actions/open-chrome';
import { useOpenCursor } from '@/packages/projects/actions/open-cursor';
import { projectHasWebRepo } from '@/utils/projects';

type OpenMenuProps = {
  disabled: boolean;
};

/**
 * "Open" dropdown — open the project in Cursor or the web app in Chrome.
 */
export const OpenMenu = ({ disabled }: OpenMenuProps) => {
  const { id } = useAppSelector((s) => s.currentProject);
  const projectRepos = useAppSelector((s) => s.projectRepos);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const cursor = useOpenCursor(id);
  const chrome = useOpenChrome(id);
  // Show feedback for whichever action is active (most recent wins when both are).
  const active = chrome.state !== 'idle' ? chrome : cursor;
  const feedbackState = active.state === 'created' ? 'opened' : active.state;

  const hasWeb = useMemo(() => projectHasWebRepo(projectRepos, id), [projectRepos, id]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onDocumentMouseDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocumentMouseDown);
    return () => document.removeEventListener('mousedown', onDocumentMouseDown);
  }, [menuOpen]);

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <button
        type="button"
        className={detailPageStyles.secondaryButton}
        disabled={disabled}
        aria-expanded={menuOpen}
        aria-busy={feedbackState === 'opening'}
        title={active.message || undefined}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {feedbackState === 'opening' ? (
          <Loader2 className={`${styles.icon} animate-spin text-blue-600`} aria-hidden />
        ) : null}
        {feedbackState === 'opened' ? (
          <Check className={`${styles.icon} text-green-600`} aria-hidden />
        ) : null}
        {feedbackState === 'error' ? (
          <AlertCircle className={`${styles.icon} text-red-600`} aria-hidden />
        ) : null}
        <span className={styles.feedback[feedbackState]}>
          {feedbackState === 'idle' ? 'Open' : active.message}
        </span>
        <ChevronDown className={styles.icon} aria-hidden />
      </button>
      {menuOpen ? (
        <div className={styles.menu} role="menu">
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            disabled={cursor.state === 'opening'}
            onClick={() => {
              setMenuOpen(false);
              void cursor.open();
            }}
          >
            <SquareTerminal className={styles.icon} aria-hidden />
            Open in Cursor
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            disabled={!hasWeb || chrome.state === 'opening'}
            onClick={() => {
              setMenuOpen(false);
              void chrome.open();
            }}
          >
            <Globe className={styles.icon} aria-hidden />
            Open web in Chrome
          </button>
        </div>
      ) : null}
    </div>
  );
};

const styles = {
  wrap: `relative inline-flex`,
  icon: `h-3.5 w-3.5`,
  feedback: {
    idle: ``,
    opening: `text-blue-600`,
    opened: `text-green-600 max-w-[16rem] truncate`,
    error: `text-red-600 max-w-[16rem] truncate`,
  },
  menu: `
    absolute right-0 top-full z-50 mt-1 min-w-[11rem] rounded border border-gray-200
    bg-white py-1 shadow-lg
  `,
  menuItem: `
    flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-gray-800
    hover:bg-gray-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed
  `,
};
