import { iconMap } from '@/lib/icons';
import type { LucideProps } from 'lucide-react';

export default function Icon({ name, ...props }: { name: string } & LucideProps) {
  const C = iconMap[name] || iconMap.FileText;
  return <C aria-hidden="true" {...props} />;
}
