'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: AvatarSize;
  className?: string;
}

const sizeStyles: Record<AvatarSize, { container: string; text: string; px: number }> = {
  xs: { container: 'h-6 w-6', text: 'text-xs', px: 24 },
  sm: { container: 'h-8 w-8', text: 'text-sm', px: 32 },
  md: { container: 'h-10 w-10', text: 'text-base', px: 40 },
  lg: { container: 'h-12 w-12', text: 'text-lg', px: 48 },
  xl: { container: 'h-16 w-16', text: 'text-xl', px: 64 },
};

const colorGradients = [
  'from-blue-500 to-blue-600',
  'from-purple-500 to-purple-600',
  'from-pink-500 to-pink-600',
  'from-green-500 to-green-600',
  'from-yellow-500 to-yellow-600',
  'from-red-500 to-red-600',
  'from-indigo-500 to-indigo-600',
  'from-cyan-500 to-cyan-600',
];

function getColorFromName(name: string): string {
  const charCode = name.charCodeAt(0);
  return colorGradients[charCode % colorGradients.length];
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const { container, text, px } = sizeStyles[size];
  const initials = getInitials(name);
  const gradient = getColorFromName(name);

  if (src) {
    return (
      <div
        className={cn(
          'relative rounded-full overflow-hidden flex-shrink-0 ring-2 ring-surface-light dark:ring-surface-dark',
          container,
          className
        )}
      >
        <Image
          src={src}
          alt={name}
          width={px}
          height={px}
          className="object-cover w-full h-full"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-full flex-shrink-0 flex items-center justify-center',
        `bg-gradient-to-br ${gradient} text-white font-semibold`,
        'ring-2 ring-surface-light dark:ring-surface-dark',
        container,
        text,
        className
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
