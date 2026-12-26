'use client';

import { useMemo } from 'react';
import { getRepoRoleLabel } from '@/packages/project-detail-page/get-repo-role-label';
import type { SystemMapData } from '@/model';
import { useAppDispatch, useAppSelector } from '@/store';
import { SystemMapBuilderActions } from '@/store/builders/systemMapBuilder';
import { describeEndpointSource } from '../describe-endpoint-source';
import { EndpointList } from '../endpoint-list';
import { getNodeName } from '../get-node-name';
import { LinkList } from '../link-list';
import { NODE_IDS, NODE_NOTES } from '../map-nodes';
import { parsePartId } from '../parse-part-id';

type DetailsPanelProps = {
  data: SystemMapData;
  /** A box on the map, or a whole project when opened from a link in this panel. */
  partId: string;
};

/** Everything known about the selected part: status, who it talks to, repos and endpoints. */
export const DetailsPanel = ({ data, partId }: DetailsPanelProps) => {
  const { ownerId: nodeId } = parsePartId(partId);
  const dispatch = useAppDispatch();
  const { layout } = useAppSelector((state) => state.systemMapLayout);
  const project = useMemo(() => data.projects.find((row) => row.id === nodeId), [data, nodeId]);
  const isGateway = nodeId === NODE_IDS.mainGateway || nodeId === NODE_IDS.expressGateway;
  const gateway = isGateway
    ? data.gateways.find((row) => (row.id === 'main') === (nodeId === NODE_IDS.mainGateway))
    : undefined;
  const carried = gateway ? data.links.filter((link) => link.kind === 'app' && link.via === gateway.id) : [];
  const calls = data.links.filter((link) => link.from === nodeId && link.kind === 'app');
  const calledBy = data.links.filter((link) => link.to === nodeId && link.kind === 'app');
  const manages = data.links.filter((link) => link.from === nodeId && link.kind === 'manages');
  const planned = layout.plannedLinks.filter((link) => parsePartId(link.from).ownerId === nodeId || parsePartId(link.to).ownerId === nodeId,
  );
  const managedBy = data.links.filter((link) => link.to === nodeId && link.kind === 'manages');

  const select = (id: string | null): void => {
    dispatch(SystemMapBuilderActions.selectNode(id));
  };

  return (
    <aside className={styles.panel} aria-label="Selected part">
      <div className={styles.header}>
        <h2 className={styles.title}>{getNodeName(partId, data.projects)}</h2>
        <button type="button" className={styles.close} onClick={() => select(null)}>
          Close
        </button>
      </div>
      <div className={styles.content}>
        <p className={styles.text}>{NODE_NOTES[nodeId] ?? project?.description}</p>

        {gateway ? (
          <section>
            <h3 className={styles.sectionTitle}>Status</h3>
            <p className={styles.text}>
              {gateway.status === 'up' ? 'Running' : 'Not answering'} at {gateway.url ?? 'an unknown address'}
            </p>
            {gateway.error ? <p className={styles.problem}>{gateway.error}</p> : null}
          </section>
        ) : null}

        {project && project.studioServices.length > 0 ? (
          <section>
            <h3 className={styles.sectionTitle}>On the studio Mac</h3>
            {project.studioServices.map((service) => (
              <div key={service.tier}>
                <p className={styles.text}>
                  {service.tier}: {service.status === 'healthy' ? 'running' : service.status}
                </p>
                {service.error ? <p className={styles.problem}>Last error: {service.error}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        {project && !isGateway && project.origin === 'hub' ? (
          <section>
            <h3 className={styles.sectionTitle}>On this Mac</h3>
            <p className={styles.text}>
              API {project.thisMac.api ? 'running' : 'not running'}
            </p>
            <p className={styles.text}>
              {project.lastCommitAt
                ? `Last commit here ${new Date(project.lastCommitAt).toLocaleDateString()}`
                : 'No copy on this Mac'}
            </p>
          </section>
        ) : null}

        <LinkList title="Calls" side="to" links={calls} data={data} onSelect={select} />
        <LinkList title="Called by" side="from" links={calledBy} data={data} onSelect={select} />
        <LinkList title="Runs jobs on" side="to" links={manages} data={data} onSelect={select} />
        <LinkList title="Jobs run by" side="from" links={managedBy} data={data} onSelect={select} />

        {planned.length > 0 ? (
          <section>
            <h3 className={styles.sectionTitle}>Planned lines</h3>
            {planned.map((link) => (
              <p key={link.id} className={styles.text}>
                {getNodeName(link.from, data.projects)} → {getNodeName(link.to, data.projects)}
                {layout.lineLabels[link.id] ? `: ${layout.lineLabels[link.id]}` : ''}
              </p>
            ))}
          </section>
        ) : null}

        {carried.length > 0 ? (
          <section>
            <h3 className={styles.sectionTitle}>App-to-app calls it carries</h3>
            {carried.map((link) => (
              <p key={link.id} className={styles.text}>
                {getNodeName(link.from, data.projects)} → {getNodeName(link.to, data.projects)}
              </p>
            ))}
          </section>
        ) : null}

        {project && project.repos.length > 0 ? (
          <section>
            <h3 className={styles.sectionTitle}>Repos</h3>
            {project.repos.map((repo) => (
              <p key={repo.repoName} className={styles.repo}>
                {repo.repoUrl ? (
                  <a href={repo.repoUrl} target="_blank" rel="noreferrer" className={styles.link}>
                    {repo.repoName}
                  </a>
                ) : (
                  repo.repoName
                )}{' '}
                <span className={styles.muted}>{getRepoRoleLabel(repo.role)}</span>
              </p>
            ))}
          </section>
        ) : null}

        {project && !isGateway ? (
          <section>
            <h3 className={styles.sectionTitle}>
              Endpoints{project.endpoints.items.length > 0 ? ` (${project.endpoints.items.length})` : ''}
            </h3>
            <p className={styles.muted}>{describeEndpointSource(project.endpoints)}</p>
            {project.endpoints.note ? <p className={styles.muted}>Gateway says: {project.endpoints.note}</p> : null}
            <EndpointList endpoints={project.endpoints.items} />
          </section>
        ) : null}
      </div>
    </aside>
  );
};

const styles = {
  panel: `
    absolute inset-y-2 right-2 z-10 flex w-80 max-w-[calc(100%-1rem)] flex-col rounded border border-gray-300 bg-white shadow-lg
  `,
  header: `
    flex items-center justify-between gap-2 border-b border-gray-300 bg-gray-50 px-3 py-2
  `,
  title: `
    text-sm font-semibold text-gray-900
  `,
  close: `
    cursor-pointer text-xs text-gray-600 hover:text-gray-900
  `,
  content: `
    flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3
  `,
  sectionTitle: `
    mb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500
  `,
  text: `
    text-xs text-gray-700
  `,
  problem: `
    break-words text-[11px] text-red-700
  `,
  repo: `
    break-all text-xs text-gray-700
  `,
  link: `
    text-blue-700 hover:underline
  `,
  muted: `
    text-[11px] text-gray-500
  `,
};
