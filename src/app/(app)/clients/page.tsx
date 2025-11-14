'use client';
import { ClientsList } from './components/clients-list';
import { useData } from '@/context/data-context';

export default function ClientsPage() {
  const { clients } = useData();

  return (
    <ClientsList clients={clients} />
  );
}
