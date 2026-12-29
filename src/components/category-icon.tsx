import {
  Briefcase,
  Award,
  IdCard,
  Landmark,
  FileText,
  Megaphone,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  award: Award,
  "id-card": IdCard,
  landmark: Landmark,
  "file-text": FileText,
  megaphone: Megaphone,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] || FileText;
  return <Icon className={className} />;
}
