export function Avatar({
  name,
  hue = 30,
  size = 'md',
}: {
  name: string;
  hue?: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const sizeClass =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-16 w-16 text-xl' : 'h-10 w-10 text-sm';

  return (
    <div
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-sm ring-2 ring-white/40 dark:ring-black/30`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue}, 68%, 40%), hsl(${(hue + 28) % 360}, 74%, 28%))`,
      }}
      aria-label={name}
    >
      {initials || 'W'}
    </div>
  );
}
