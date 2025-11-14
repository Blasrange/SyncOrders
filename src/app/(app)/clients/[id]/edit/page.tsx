'use client';
import { ClientForm } from '../../components/client-form';
import { notFound } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { useData } from '@/context/data-context';

export default function EditClientPage({ params }: { params: { id: string } }) {
  const { getClientById } = useData();
  const client = getClientById(params.id);

  if (!client) {
    notFound();
  }

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <ClientForm client={client} />
        </CardContent>
      </Card>
    </>
  );
}
