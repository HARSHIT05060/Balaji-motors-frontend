export default function CurvedDivider({ from = '#101719', to = '#F4F1E9', flip = false, variant = 'wave' }) {
  const path = variant === 'arch'
    ? 'M0,48 C360,0 1080,0 1440,48 L1440,96 L0,96 Z'
    : flip
      ? 'M0,64 C280,10 620,96 980,38 C1180,8 1340,24 1440,48 L1440,96 L0,96 Z'
      : 'M0,32 C240,86 580,2 960,52 C1180,80 1330,44 1440,18 L1440,96 L0,96 Z';

  return (
    <div
      className="relative w-full overflow-hidden leading-[0] -my-px select-none pointer-events-none"
      style={{ backgroundColor: from }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="block w-full h-10 sm:h-14 md:h-20"
      >
        <path d={path} fill={to} />
      </svg>
    </div>
  );
}
