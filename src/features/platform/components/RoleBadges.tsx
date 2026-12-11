import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';

const tones: Record<string, BadgeTone> = { admin: 'solid', moderator: 'primary', citizen: 'neutral' };
const known = ['admin', 'moderator', 'citizen'] as const;

/** The roles of a user, the platform's own roles by their translated names. */
export function RoleBadges({ roles }: { roles: string[] }) {
  const { t } = useTranslation();
  return (
    <>
      {roles.map((role) => (
        <Badge key={role} tone={tones[role] ?? 'outline'}>
          {known.includes(role as (typeof known)[number])
            ? t(`platformUsers.roles.${role as (typeof known)[number]}`)
            : role}
        </Badge>
      ))}
    </>
  );
}
