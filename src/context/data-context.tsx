"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { Client, mockClients } from "@/lib/data";

interface DataContextType {
  clients: Client[];
  getClientById: (id: string) => Client | undefined;
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedClients = localStorage.getItem("clients");
      if (storedClients) {
        setClients(JSON.parse(storedClients));
      } else {
        setClients(mockClients);
      }
    } catch (error) {
      console.error("Failed to parse clients from localStorage", error);
      setClients(mockClients);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem("clients", JSON.stringify(clients));
      } catch (error) {
        console.error("No se pudieron guardar los clientes en el almacenamiento local.", error);
      }
    }
  }, [clients, isLoaded]);

  const getClientById = (id: string) => {
    return clients.find((c) => c.id === id);
  };

  const addClient = (client: Client) => {
    setClients((prevClients) => [...prevClients, client]);
  };

  const updateClient = (updatedClient: Client) => {
    setClients((prevClients) =>
      prevClients.map((c) => (c.id === updatedClient.id ? updatedClient : c))
    );
  };

  const deleteClient = (id: string) => {
    setClients((prevClients) => prevClients.filter((c) => c.id !== id));
  };

  const value = {
    clients,
    getClientById,
    addClient,
    updateClient,
    deleteClient,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData debe utilizarse dentro de un DataProveedor.");
  }

  // Nueva función para actualizar solo el consecutivo
  const updateClientConsecutive = (
    clientId: string,
    newConsecutive: number
  ) => {
    const client = context.getClientById(clientId);
    if (!client || !client.orderGeneration) return;
    context.updateClient({
      ...client,
      orderGeneration: {
        enabled: client.orderGeneration.enabled,
        prefix: client.orderGeneration.prefix,
        incrementForEachLine: client.orderGeneration.incrementForEachLine,
        consecutive: newConsecutive,
      },
    });
  };

  return {
    ...context,
    updateClientConsecutive,
  };
}
