"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { ClientDataUploader } from "./components/client-data-uploader";
import { OrdersTable } from "./components/orders-table";
import { Order, Client } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useData } from "@/context/data-context";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DashboardPage() {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [unfilteredData, setUnfilteredData] = useState<any[]>([]);
  const [processedOrders, setProcessedOrders] = useState<Order[]>([]);
  const [filterValues, setFilterValues] = useState<string[]>([]);
  const [selectedFilterValue, setSelectedFilterValue] = useState<string | null>(
    null
  );

  // Cuando cambia el filtro, reiniciar el procesamiento y limpiar órdenes previas
  const handleFilterChange = (value: string) => {
    setSelectedFilterValue(value);
    // Forzar reprocesamiento limpiando processedOrders y actualizando un trigger
    setProcessedOrders([]);
    setLastUpdate({ clientId: null, consecutive: null }); // fuerza el efecto de procesamiento
  };
  const [isProcessing, setIsProcessing] = useState(false);
  // Estado local para evitar bucles de actualización recursivos
  const [lastUpdate, setLastUpdate] = useState<{
    clientId: string | null;
    consecutive: number | null;
  }>({ clientId: null, consecutive: null });

  const { toast } = useToast();
  const { clients, getClientById, updateClientConsecutive } = useData();

  const selectedClient = useMemo(() => {
    return selectedClientId ? getClientById(selectedClientId) : null;
  }, [selectedClientId, getClientById]);

  // Effect 1: Reset state when client changes
  useEffect(() => {
    setUnfilteredData([]);
    setProcessedOrders([]);
    setFilterValues([]);
    setSelectedFilterValue(null);
    setIsProcessing(false);
  }, [selectedClientId]);

  const processData = useCallback(
    (dataToProcess: any[], client: Client) => {
      if (!client || dataToProcess.length === 0) return;

      // Evitar bucle: si la última actualización fue para este cliente y consecutivo, no reprocesar
      if (
        lastUpdate.clientId === client.id &&
        lastUpdate.consecutive === client.orderGeneration?.consecutive
      ) {
        return;
      }

      setIsProcessing(true);
      try {
        let orders: Order[] = [];
        let currentOrderNumber = client.orderGeneration?.consecutive ?? 1;
        let lastGeneratedOrderNumberForFile: string | null = null;

        dataToProcess.forEach((row, rowIndex) => {
          const order: Order = { id: `order-${Date.now()}-${rowIndex}` };
          let generatedOrderValue: string | null = null;

          if (client.orderGeneration?.enabled) {
            const prefix = client.orderGeneration.prefix ?? "";
            if (client.orderGeneration.incrementForEachLine) {
              generatedOrderValue = `${prefix}${currentOrderNumber++}`;
            } else {
              if (!lastGeneratedOrderNumberForFile) {
                lastGeneratedOrderNumberForFile = `${prefix}${currentOrderNumber}`;
              }
              generatedOrderValue = lastGeneratedOrderNumberForFile;
            }
          }

          const combinedValues: { [key: string]: string } = {};
          client.combinedFields?.forEach((combinedField) => {
            let formattedValue = combinedField.format;
            const placeholders =
              formattedValue.match(/\{\{\{([^}]+)\}\}\}/g) || [];
            for (const placeholder of placeholders) {
              const fieldName = placeholder.replace(/\{|\}/g, "");
              formattedValue = formattedValue.replace(
                placeholder,
                row[fieldName] || ""
              );
            }
            combinedValues[combinedField.name] = formattedValue;
          });

          client.fieldMapping.forEach((mapping) => {
            let value: any;
            if (mapping.clientField === "GeneratedOrder") {
              value = generatedOrderValue;
            } else if (combinedValues[mapping.clientField] !== undefined) {
              value = combinedValues[mapping.clientField];
            } else if (row[mapping.clientField] !== undefined) {
              value = row[mapping.clientField];
            }

            if (value !== undefined && value !== null) {
              order[mapping.systemField] = String(value);
            }
          });

          client.fixedFields?.forEach((fixed) => {
            order[fixed.fieldName] = fixed.fieldValue;
          });

          orders.push(order);
        });

        if (
          client.orderGeneration?.enabled &&
          !client.orderGeneration.incrementForEachLine &&
          dataToProcess.length > 0
        ) {
          currentOrderNumber++;
        }

        setProcessedOrders(orders);
        toast({
          title: "Procesamiento Completo",
          description: `${orders.length} líneas han sido generadas exitosamente.`,
        });

        // Actualizar consecutivo solo si es necesario y registrar la actualización localmente
        if (
          client.orderGeneration?.enabled &&
          client.id &&
          client.orderGeneration.consecutive !== currentOrderNumber
        ) {
          updateClientConsecutive(client.id, currentOrderNumber);
          setLastUpdate({
            clientId: client.id,
            consecutive: currentOrderNumber,
          });
        } else {
          setLastUpdate({
            clientId: client.id,
            consecutive: client.orderGeneration?.consecutive ?? null,
          });
        }
      } catch (error) {
        console.error("Failed to process data:", error);
        toast({
          title: "Processing Error",
          description:
            "An unexpected error occurred. Please check the console for details.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [toast, updateClientConsecutive, lastUpdate]
  );

  // Effect 2: Trigger processing logic.
  useEffect(() => {
    if (!selectedClient || unfilteredData.length === 0) return;

    if (selectedClient.filterField) {
      if (selectedFilterValue) {
        const dataToProcess = unfilteredData.filter(
          (row) => row[selectedClient.filterField!] === selectedFilterValue
        );
        processData(dataToProcess, selectedClient);
      }
    } else {
      processData(unfilteredData, selectedClient);
    }
  }, [unfilteredData, selectedFilterValue, selectedClient, processData]);

  // Effect 3: Populate filter dropdown when data is loaded
  useEffect(() => {
    if (selectedClient?.filterField && unfilteredData.length > 0) {
      const uniqueValues = [
        ...new Set(
          unfilteredData
            .map((row) => row[selectedClient.filterField!])
            .filter(Boolean)
        ),
      ];
      setFilterValues(uniqueValues);

      // Si el valor actual del filtro ya no existe, selecciona el primero
      if (uniqueValues.length === 1) {
        setSelectedFilterValue(uniqueValues[0]);
      } else if (
        selectedFilterValue &&
        !uniqueValues.includes(selectedFilterValue)
      ) {
        setSelectedFilterValue(uniqueValues[0] ?? null);
      } else if (!selectedFilterValue) {
        setSelectedFilterValue(null);
      }
      // No limpiar processedOrders aquí, dejar que el efecto de procesamiento lo maneje
    } else {
      setFilterValues([]);
      setSelectedFilterValue(null);
    }
  }, [unfilteredData, selectedClient?.filterField]);

  const handleDataLoaded = (data: any[]) => {
    setUnfilteredData(data);
    setProcessedOrders([]);
  };

  // Estructura de columnas requerida para la exportación
  const EXPORT_COLUMNS = [
    "ORDER",
    "ORDER2",
    "PURCHASE_ORDER",
    "INVOICE",
    "TRACKING",
    "ORDER_DATE",
    "SERVICE_DATE",
    "SERVICE_DATE_MIN",
    "SERVICE_DATE_MAX",
    "OUTBOUNDTYPE_CODE",
    "PRIORITY",
    "NOTE",
    "CARRIER_CODE",
    "CUSTOMER_CODE",
    "STORE_CODE",
    "CITY_STORE_CODE",
    "STORE_ADDRESS",
    "STORE_PHONE",
    "STORE2_CODE",
    "STORE2_CITY_CODE",
    "STORE2_ADDRESS",
    "STORE2_PHONE",
    "SKU",
    "LOT",
    "CREATED_DATE",
    "EXPIRY_DATE",
    "SERIAL",
    "QUALITY_STATE",
    "QTY",
    "PRICE",
    "TAXES",
    "UOM_CODE",
    "REFERENCE",
  ];

  const exportToExcel = () => {
    if (processedOrders.length === 0) return;
    // Reordenar y asegurar todas las columnas
    const exportData = processedOrders.map((order) => {
      const row: Record<string, any> = {};
      EXPORT_COLUMNS.forEach((col) => {
        row[col] = order[col] ?? "";
      });
      return row;
    });
    const worksheet = XLSX.utils.json_to_sheet(exportData, {
      header: EXPORT_COLUMNS,
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
    XLSX.writeFile(
      workbook,
      `WMS_Orders_${new Date().toISOString().split("T")[0]}.xls`,
      { bookType: "biff8" }
    );
  };

  const isDataLoaded = unfilteredData.length > 0;
  const isFilterApplicable = !!selectedClient?.filterField && isDataLoaded;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Seleccionar cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              onValueChange={setSelectedClientId}
              value={selectedClientId || ""}
              disabled={isProcessing}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <ClientDataUploader
          onDataLoaded={handleDataLoaded}
          selectedClient={selectedClient || null}
          isReadyForUpload={!!selectedClient}
          isProcessing={isProcessing}
        />

        {isFilterApplicable && (
          <Card>
            <CardHeader>
              <CardTitle>3. Seleccionar filtro</CardTitle>
              <CardDescription>
                Filtrar por {selectedClient?.filterField}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                onValueChange={handleFilterChange}
                value={selectedFilterValue || ""}
                disabled={
                  isProcessing || !isDataLoaded || filterValues.length === 0
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={`Select value for ${selectedClient?.filterField}`}
                  />
                </SelectTrigger>
                <SelectContent>
                  {filterValues.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="lg:col-span-2">
        {isProcessing ? (
          <Card className="flex items-center justify-center h-full min-h-[500px] border-dashed">
            <div className="text-center text-muted-foreground">
              <Loader2 className="mx-auto h-12 w-12 animate-spin" />
              <p className="text-lg font-medium mt-4">Procesamiento de datos...</p>
              <p>Aplicando transformaciones y generando órdenes.</p>
            </div>
          </Card>
        ) : processedOrders.length > 0 ? (
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <div>
                <CardTitle>Revisar y Descargar</CardTitle>
                <CardDescription>
                  {processedOrders.length} Lineas procesadas
                </CardDescription>
              </div>
              <Button onClick={exportToExcel} size="sm">
                <Download className="mr-2 h-4 w-4" />
                Descargar Órdenes
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <OrdersTable orders={processedOrders} />
            </CardContent>
          </Card>
        ) : (
          <Card className="flex items-center justify-center h-full min-h-[500px] border-dashed">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">No hay órdenes para mostrar</p>
              <p>
                Selecciona un cliente, sube un archivo y los datos serán procesados.
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
