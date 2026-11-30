import { getAllProviders, getAllTenants } from '@/lib/services/repository';
import DoctorsDirectoryClient from './DoctorsDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function DoctorsDirectoryPage() {
  const providers = await getAllProviders();
  const tenants = await getAllTenants();

  return (
    <DoctorsDirectoryClient
      initialProviders={providers}
      initialTenants={tenants}
    />
  );
}
