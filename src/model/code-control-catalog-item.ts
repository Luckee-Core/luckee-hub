/** A Code Control software system as listed by hub Express for "Add from Code Control". */
export type CodeControlCatalogItem = {
  softwareSystemId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  repoCount: number;
  repoRoles: string[];
  /** Hub project id when this system is already in the catalog. */
  hubProjectId: string | null;
};

export type ImportCodeControlSystemResult = {
  projectId: string;
  created: boolean;
  repoNames: string[];
  warnings: string[];
};
