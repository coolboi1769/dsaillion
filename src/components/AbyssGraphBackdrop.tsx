import type { RarityTier, RoundResult } from '../types';

interface AbyssGraphBackdropProps {
  results: RoundResult[];
  activeRoundIndex: number;
  screenKind: 'home' | 'dive' | 'catch';
  totalRounds?: number;
}

// 5 horizontal node columns spanning most of the 1440-unit wide canvas
const COLS_X = [170, 445, 720, 995, 1270];
const ROOT_X = 720;
const START_Y = 170;
const LAYER_STEP_Y = 330;

interface WorldNode {
  x: number;
  y: number;
  layer: number;
}

function tierToCol(tier: RarityTier, roundIdx: number): number {
  switch (tier) {
    case 'miss':
      return roundIdx % 2 === 0 ? 1 : 3;
    case 'surface':
      return 2;
    case 'trap':
      return roundIdx % 2 === 0 ? 1 : 3;
    case 'mid':
      return roundIdx % 2 === 0 ? 3 : 1;
    case 'rare':
      return roundIdx % 2 === 0 ? 0 : 4;
    case 'deep':
    case 'krillion':
      return roundIdx % 2 === 0 ? 4 : 0;
  }
}

function tierToColor(tier: RarityTier): string {
  switch (tier) {
    case 'miss':
      return '#647999';
    case 'surface':
      return '#e8f1fa';
    case 'trap':
      return '#ff5e7e';
    case 'mid':
      return '#ffb454';
    case 'rare':
    case 'deep':
    case 'krillion':
      return '#2af5d2';
  }
}

function buildCubicEdge(a: WorldNode, b: WorldNode): string {
  const midY = (a.y + b.y) / 2;
  return `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
}

export function AbyssGraphBackdrop({
  results,
  activeRoundIndex,
  screenKind,
  totalRounds = 7,
}: AbyssGraphBackdropProps) {
  // Build traversed node chain from L0 down through completed rounds
  const pathNodes: Array<WorldNode & { tier?: RarityTier; meters?: number }> = [
    { x: ROOT_X, y: START_Y, layer: 0 },
  ];

  results.forEach((res, idx) => {
    const layer = idx + 1;
    const col = tierToCol(res.tier, idx);
    pathNodes.push({
      x: COLS_X[col],
      y: START_Y + layer * LAYER_STEP_Y,
      layer,
      tier: res.tier,
      meters: res.meters,
    });
  });

  const activeNode = pathNodes[pathNodes.length - 1];
  const activeColor = activeNode.tier ? tierToColor(activeNode.tier) : '#2af5d2';

  // Camera pans downward smoothly on each new question (and settles near the trench on Catch)
  const cameraLayer =
    screenKind === 'home'
      ? 0
      : screenKind === 'catch'
        ? Math.max(0, totalRounds - 2)
        : Math.min(totalRounds - 1, activeRoundIndex);

  const cameraOffsetY = -cameraLayer * LAYER_STEP_Y;

  // Ambient wide-spanning lattice edges across layers 0..7
  const skeletonEdges: string[] = [];
  for (let c = 0; c < COLS_X.length; c += 1) {
    skeletonEdges.push(
      buildCubicEdge(
        { x: ROOT_X, y: START_Y, layer: 0 },
        { x: COLS_X[c], y: START_Y + LAYER_STEP_Y, layer: 1 },
      ),
    );
  }
  for (let layer = 1; layer < totalRounds; layer += 1) {
    const yA = START_Y + layer * LAYER_STEP_Y;
    const yB = START_Y + (layer + 1) * LAYER_STEP_Y;
    for (let cA = 0; cA < COLS_X.length; cA += 1) {
      for (let cB = 0; cB < COLS_X.length; cB += 1) {
        if (Math.abs(cA - cB) <= 1 || (cA === 0 && cB === 4) || (cA === 4 && cB === 0)) {
          skeletonEdges.push(
            buildCubicEdge({ x: COLS_X[cA], y: yA, layer }, { x: COLS_X[cB], y: yB, layer: layer + 1 }),
          );
        }
      }
    }
  }

  return (
    <div className="abyss-backdrop" aria-hidden="true">
      <svg
        className="abyss-bg-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.38" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g
          className="graph-camera-group"
          style={{ transform: `translateY(${cameraOffsetY}px)` }}
        >
          {/* Horizontal stratum contour lines per layer */}
          {Array.from({ length: totalRounds + 1 }, (_, layer) => {
            const y = START_Y + layer * LAYER_STEP_Y;
            const depthLabel = `${(layer * 1000).toLocaleString('en-US')} m`;
            return (
              <g key={`contour-${layer}`}>
                <line x1={0} y1={y} x2={1440} y2={y} className="bg-contour-line" />
                <text x={44} y={y - 10} className="bg-contour-label">
                  L{layer} · {depthLabel}
                </text>
                <text x={1396} y={y - 10} textAnchor="end" className="bg-contour-label">
                  L{layer}
                </text>
              </g>
            );
          })}

          {/* Wide lattice edges */}
          <g className="bg-skeleton-edges">
            {skeletonEdges.map((d, idx) => (
              <path key={idx} d={d} fill="none" />
            ))}
          </g>

          {/* Candidate unvisited nodes across screen width */}
          {Array.from({ length: totalRounds }, (_, i) => i + 1).map((layer) => {
            const y = START_Y + layer * LAYER_STEP_Y;
            const visited = pathNodes[layer];
            return (
              <g key={`layer-nodes-${layer}`}>
                {COLS_X.map((cx, colIdx) => {
                  if (visited && visited.x === cx) return null;
                  return (
                    <circle
                      key={`${layer}-${colIdx}`}
                      cx={cx}
                      cy={y}
                      r={6}
                      className="bg-idle-node"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Root node L0 */}
          <circle cx={ROOT_X} cy={START_Y} r={9} className="bg-root-node" />

          {/* Traversed glowing edges descending layer by layer */}
          {pathNodes.slice(1).map((node, idx) => {
            const prev = pathNodes[idx];
            const d = buildCubicEdge(prev, node);
            const stroke = node.tier ? tierToColor(node.tier) : '#2af5d2';
            const isMiss = node.tier === 'miss';
            return (
              <path
                key={`traversed-${node.layer}`}
                d={d}
                pathLength={1}
                fill="none"
                stroke={stroke}
                className={`bg-active-edge ${isMiss ? 'is-miss' : ''}`}
              />
            );
          })}

          {/* Visited nodes with depth labels */}
          {pathNodes.slice(1).map((node) => {
            const color = node.tier ? tierToColor(node.tier) : '#2af5d2';
            return (
              <g key={`visited-${node.layer}`}>
                <circle cx={node.x} cy={node.y} r={10} fill={color} className="bg-visited-node" />
                {node.meters !== undefined ? (
                  <text
                    x={node.x >= 995 ? node.x - 18 : node.x + 18}
                    y={node.y + 5}
                    textAnchor={node.x >= 995 ? 'end' : 'start'}
                    fill={color}
                    className="bg-node-score"
                  >
                    +{node.meters} m
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Active probe beacon gliding along the graph */}
          <g
            className="bg-probe-group"
            style={{ transform: `translate(${activeNode.x}px, ${activeNode.y}px)` }}
          >
            <circle r={42} fill="url(#nodeGlow)" />
            <circle r={17} className="bg-probe-halo" stroke={activeColor} />
            <circle r={9} fill={activeColor} />
          </g>
        </g>
      </svg>
    </div>
  );
}
