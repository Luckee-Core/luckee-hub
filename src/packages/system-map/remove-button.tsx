import { X } from 'lucide-react';

type RemoveButtonProps = {
  label: string;
  onClick: () => void;
};

/** Small delete button on a selected label, group or planned line. */
export const RemoveButton = ({ label, onClick }: RemoveButtonProps) => (
  <button type="button" aria-label={label} title={label} onClick={onClick} className={styles.button}>
    <X size={12} aria-hidden />
  </button>
);

const styles = {
  button: `
    nodrag nopan cursor-pointer rounded border border-gray-300 bg-white p-0.5 text-gray-600 hover:bg-red-50 hover:text-red-700
  `,
};
