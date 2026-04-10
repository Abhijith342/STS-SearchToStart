export default function TierBadge({ tier }) {
  const getStyles = () => {
    switch (tier) {
      case 'EARLY': return "bg-[#bbf7d0] text-[#166534]"; // green
      case 'GROWTH': return "bg-[#bfdbfe] text-[#1e3a8a]"; // blue
      case 'SCALE': return "bg-[#e9d5ff] text-[#581c87]"; // purple
      default: return "bg-bgSurface border border-borderColor text-textSecondary";
    }
  };

  return (
    <span className={`badge ${getStyles()}`}>
      {tier} Stage
    </span>
  );
}
