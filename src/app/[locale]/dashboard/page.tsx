import DashboardPage from '@/app/dashboard/page';

export const instant = false;

interface LocaleDashboardPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    edit?: string;
    new?: string;
    subscription?: string;
  }>;
}

export default async function LocaleDashboardPage({
  searchParams,
}: LocaleDashboardPageProps) {
  return <DashboardPage searchParams={searchParams} />;
}