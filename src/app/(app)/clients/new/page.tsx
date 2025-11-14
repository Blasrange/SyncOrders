'use client'
import { ClientForm } from '../components/client-form';
import { Card, CardContent } from '@/components/ui/card';

export default function NewClientPage() {
  return (
    <>
      <Card>
        <CardContent className="p-6">
          <ClientForm />
        </CardContent>
      </Card>
    </>
  );
}
