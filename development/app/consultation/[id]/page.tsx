import React from 'react';
import ConsultationRoomClient from '@/components/ConsultationRoomClient';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ConsultationRoomPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { role?: string; userId?: string };
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      provider: { include: { user: true } }
    }
  });

  if (!booking) notFound();

  // Infer user & role from params or default to patient / doctor based on role flag
  const role = searchParams.role === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER';
  const userId = searchParams.userId || (role === 'PROVIDER' ? booking.provider.userId : booking.customerId);
  const participantName = role === 'PROVIDER' ? booking.provider.user.name : booking.customer.name;

  return (
    <ConsultationRoomClient
      bookingId={booking.id}
      userId={userId}
      userRole={role}
      participantName={participantName}
    />
  );
}
