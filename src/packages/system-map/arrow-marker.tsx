type ArrowMarkerProps = {
  id: string;
};

/** Arrow head in the colour of its line. The canvas and the PDF each define their own. */
export const ArrowMarker = ({ id }: ArrowMarkerProps) => (
  <defs>
    <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
      <path d="M 0 0 L 8 4 L 0 8 z" className="fill-[context-stroke] stroke-none" />
    </marker>
  </defs>
);
