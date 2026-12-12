'use client';

import { useAppDispatch } from '@/store';
import { openCodeControlImportModalThunk } from '@/store/thunks/code-control-import';

export const AddFromCodeControlButton = () => {
  const dispatch = useAppDispatch();

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => void dispatch(openCodeControlImportModalThunk())}
    >
      Add from Code Control
    </button>
  );
};

const styles = {
  button: `
    h-7 px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded
    hover:bg-gray-50 transition-colors cursor-pointer
  `,
};
