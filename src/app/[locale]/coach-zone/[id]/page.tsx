import CoachAthleteDetailPage from '@/app/coach-zone/[id]/page';

export const instant = false;

interface LocaleCoachZoneDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function LocaleCoachZoneDetailPage({
  params,
}: LocaleCoachZoneDetailPageProps) {
  const { id } = await params;
  return <CoachAthleteDetailPage params={Promise.resolve({ id })} />;
}
