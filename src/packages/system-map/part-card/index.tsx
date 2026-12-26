import type { MapPart } from '../build-map-graph';
import { ControlCard } from './control-card';
import { GatewayCard } from './gateway-card';
import { ProjectCard } from './project-card';

type PartCardProps = {
  part: MapPart;
  isSelected: boolean;
};

/** The box for one part. Used on the canvas and in the PDF. */
export const PartCard = ({ part, isSelected }: PartCardProps) => {
  if (part.kind === 'control') return <ControlCard id={part.id} isSelected={isSelected} />;
  if (part.kind === 'gateway') return <GatewayCard id={part.id} gateway={part.gateway} isSelected={isSelected} />;
  return <ProjectCard project={part.project} tier={part.tier} isSelected={isSelected} />;
};
