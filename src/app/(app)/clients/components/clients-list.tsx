"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { ClientsTable } from "./clients-table";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Client } from "@/lib/data";

interface ClientsListProps {
  clients: Client[];
}

export function ClientsList({ clients }: ClientsListProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClients = useMemo(() => {
    if (!searchTerm) {
      return clients;
    }
    return clients.filter((client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-6">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search clients..."
            className="w-full pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button asChild>
          <Link href="/clients/new"> 
            <Plus className="mr-2 h-4 w-4" />
            Agregar nuevo cliente
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ClientsTable clients={filteredClients} />
      </CardContent>
    </Card>
  );
}
