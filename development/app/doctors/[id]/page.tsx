import { notFound } from 'next/navigation';
import { getProviderById } from '@/lib/services/repository';
import DoctorBookingClient from './DoctorBookingClient';

export const dynamic = 'force-dynamic';

export default async function DoctorProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const result = await getProviderById(params.id);
  if (!result) {
    notFound();
  }

  const { provider, tenant } = result;

  return (
    <DoctorBookingClient
      provider={provider}
      tenant={tenant}
    />
  );
}
