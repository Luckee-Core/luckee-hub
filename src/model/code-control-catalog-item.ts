/** A Code Control software system as listed by hub Express for "Add from Code Control". */
export type CodeControlCatalogItem = {
  softwareSystemId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  repoCount: number;
  repoRoles: string[];
  /** Hub project id: the existing one when in the hub, else the id it will get. */
  hubProjectId: string;
  /** Already shown on the projects page. */
  inHub: boolean;
  /** Repos are checked out on this Mac. */
  setUpOnMachine: boolean;
};

export type AddCodeControlSystemResult = {
  hubProjectId: string;
  alreadyInHub: boolean;
};
