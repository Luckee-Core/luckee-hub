'use client';

import { AlertCircle, Check, Globe, Loader2 } from 'lucide-react';

import { useOpenChrome } from './use-open-chrome';
import type { OpenChromeState } from './use-open-chrome';

export { useOpenChrome } from './use-open-chrome';
export type { OpenChromeState } from './use-open-chrome';

type ProjectsOpenChromeActionProps = {
  projectId: string;
  disabled?: boolean;
  iconOnly?: boolean;
  iconSize?: 'sm' | 'md';
};

const textLabel: Record<OpenChromeState, string> = {
  idle: 'Chrome',
  opening: 'Opening…',
  opened: 'Opened',
  error: 'Failed',
};

export const ProjectsOpenChromeAction = ({
  projectId,
  disabled,
  iconOnly,
  iconSize = 'sm',
}: ProjectsOpenChromeActionProps) => {
  const { state, message, open } = useOpenChrome(projectId);
  const iconClass = iconSize === 'md' ? styles.iconMd : styles.iconSm;
  const base = iconOnly
    ? iconSize === 'md'
      ? styles.iconSecondaryMd
      : styles.iconSecondarySm
    : styles.secondary;
  const buttonClass = `${base} ${styles.state[state]}`;

  const icon = (() => {
    switch (state) {
      case 'opening':
        return <Loader2 className={`${iconClass} animate-spin`} aria-hidden />;
      case 'opened':
        return <Check className={iconClass} aria-hidden />;
      case 'error':
        return <AlertCircle className={iconClass} aria-hidden />;
      default:
        return <Globe className={iconClass} aria-hidden />;
    }
  })();

  return (
    <button
      type="button"
      className={buttonClass}
      disabled={disabled}
      aria-busy={state === 'opening'}
      aria-label={iconOnly ? message || 'Open in Chrome' : undefined}
      title={message || (iconOnly ? 'Open in Chrome' : undefined)}
      onClick={(event) => {
        event.stopPropagation();
        void open();
      }}
    >
      {iconOnly ? (
        icon
      ) : (
        <>
          {state !== 'idle' ? icon : null}
          {textLabel[state]}
        </>
      )}
    </button>
  );
};

const styles = {
  secondary: `
    inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-gray-700
    bg-gray-100 border border-gray-300 cursor-pointer transition-colors
    hover:bg-gray-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
  `,
  iconSecondarySm: `
    inline-flex items-center justify-center rounded p-1 text-gray-600 cursor-pointer
    transition-colors hover:bg-gray-100 hover:text-gray-900 active:scale-90
    disabled:opacity-40 disabled:cursor-not-allowed
  `,
  iconSecondaryMd: `
    inline-flex items-center justify-center rounded p-1.5 text-gray-600 cursor-pointer
    transition-colors hover:bg-gray-100 hover:text-gray-900 active:scale-90
    disabled:opacity-40 disabled:cursor-not-allowed
  `,
  state: {
    idle: ``,
    opening: `cursor-wait text-blue-600 hover:text-blue-600`,
    opened: `text-green-600 hover:text-green-600`,
    error: `text-red-600 hover:text-red-600`,
  } satisfies Record<OpenChromeState, string>,
  iconSm: `h-3.5 w-3.5`,
  iconMd: `h-5 w-5`,
};
