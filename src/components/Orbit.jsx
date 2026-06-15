import './orbit.css';

/**
 * SVG ellipse showing the orbit path plane.
 */
export function OrbitRing({ rx, ry, opacity = 0.22, style }) {
  const w = rx * 2 + 4;
  const h = ry * 2 + 4;
  return (
    <svg
      className="orbit-ring"
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        overflow: 'visible',
        ...style,
      }}
    >
      <ellipse
        cx={w / 2}
        cy={h / 2}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={`rgba(201,168,120,${opacity})`}
        strokeWidth="1"
        strokeDasharray="3 8"
      />
    </svg>
  );
}

/**
 * Glowing ball that orbits parametrically using pure CSS @keyframes.
 *
 * CSS keyframe animations run on the compositor thread and are NEVER
 * throttled — even in background/unfocused tabs. All orbit math is
 * pre-computed in JS once at render time and injected as a <style> tag.
 *
 * Two overlapping divs give real z-index depth:
 *   Front div (z above bag): visible only on the near half of the orbit
 *   Back  div (z below bag): visible only on the far half of the orbit
 * → The bag physically occludes the ball on the back pass.
 */
export function OrbitingBall({
  rx,
  ry,
  speed = 0.55,
  phase = 0,
  size = 14,
  color = 'rgba(255,224,148,1)',
  bagZIndex = 3,
  ballId,          // unique string for keyframe names
}) {
  const STEPS    = 72;
  const duration = (2 * Math.PI) / Math.abs(speed);
  const dir      = speed < 0 ? -1 : 1;

  // Pre-compute per-step values
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
    const θ     = phase + dir * (i / STEPS) * 2 * Math.PI;
    const depth = Math.sin(θ);
    return {
      pct:     `${((i / STEPS) * 100).toFixed(2)}%`,
      x:       (Math.cos(θ) * rx).toFixed(2),
      y:       (Math.sin(θ) * ry).toFixed(2),
      scale:   (0.36 + 0.64 * ((depth + 1) / 2)).toFixed(4),
      // Front div: fade in on near side, 0 on far side
      opFront: depth >= 0
        ? (0.14 + 0.86 * depth).toFixed(4)
        : '0',
      // Back div: dim on far side, 0 on near side
      opBack: depth < 0
        ? (0.07 + 0.26 * Math.abs(depth)).toFixed(4)
        : '0',
    };
  });

  const namePos   = `ob-pos-${ballId}`;
  const nameFront = `ob-front-${ballId}`;
  const nameBack  = `ob-back-${ballId}`;

  // Position + scale (shared between both divs)
  const posKF = `@keyframes ${namePos} {\n${
    frames.map(f =>
      `  ${f.pct}{transform:translate(calc(-50% + ${f.x}px),calc(-50% + ${f.y}px)) scale(${f.scale});}`
    ).join('\n')
  }\n}`;

  // Opacity for front div
  const frontKF = `@keyframes ${nameFront} {\n${
    frames.map(f => `  ${f.pct}{opacity:${f.opFront};}`).join('\n')
  }\n}`;

  // Opacity for back div
  const backKF = `@keyframes ${nameBack} {\n${
    frames.map(f => `  ${f.pct}{opacity:${f.opBack};}`).join('\n')
  }\n}`;

  const anim = (opName) =>
    `${namePos} ${duration.toFixed(2)}s linear infinite, ${opName} ${duration.toFixed(2)}s linear infinite`;

  const baseStyle = {
    width:        size,
    height:       size,
    position:     'absolute',
    left:         '50%',
    top:          '50%',
    borderRadius: '50%',
    background:   color,
    pointerEvents:'none',
    willChange:   'transform, opacity',
  };

  const glowFront = size * 2.8;
  const glowBack  = size * 1.4;

  return (
    <>
      <style>{posKF + '\n' + frontKF + '\n' + backKF}</style>

      {/* Back half — rendered below the bag */}
      <div
        className="orbiting-ball"
        style={{
          ...baseStyle,
          zIndex:    bagZIndex - 1,
          boxShadow: `0 0 ${glowBack}px ${glowBack * 0.4}px ${color}`,
          animation: anim(nameBack),
        }}
      />

      {/* Front half — rendered above the bag */}
      <div
        className="orbiting-ball"
        style={{
          ...baseStyle,
          zIndex:    bagZIndex + 1,
          boxShadow: `0 0 ${glowFront}px ${glowFront * 0.45}px ${color}`,
          animation: anim(nameFront),
        }}
      />
    </>
  );
}
