'use client';

import { ProjectsTable } from './table';
import { LuckeeParentRequiredModal } from './luckee-parent-modal';
import { ProjectSetupModal } from './project-setup-modal';
import { CodeControlImportModal } from './code-control-import-modal';

export const Projects = () => {
  return (
    <>
      <LuckeeParentRequiredModal />
      <ProjectSetupModal />
      <CodeControlImportModal />
      <div className={styles.page}>
        <ProjectsTable />
      </div>
    </>
  );
};

const styles = {
  page: `w-full`,
};
