export default function TierBadge({ tier }) {
  let colorClass = '';
  let label = tier || 'EARLY';

  switch (tier?.toUpperCase()) {
    case 'EARLY':
      colorClass = 'bg-accentTeal/10 text-accentTeal border-accentTeal/30';
      break;
    case 'GROWTH':
      colorClass = 'bg-accentBlue/10 text-accentBlue border-accentBlue/30';
      break;
    case 'SCALE':
      colorClass = 'bg-accentPurple/10 text-accentPurple border-accentPurple/30';
      break;
    default:
      colorClass = 'bg-gray-500/10 text-gray-400 border-gray-500/30';
      label = 'EARLY';
      break;
  }

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colorClass}`}>
      {label.toUpperCase()} STAGE
    </span>
  );
}
