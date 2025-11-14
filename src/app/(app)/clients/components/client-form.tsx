"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useData } from "@/context/data-context";
import type { Client } from "@/lib/data";
import { systemFields } from "@/lib/data";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Trash2, ListPlus, Combine, ArrowRightLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const { addClient, updateClient } = useData();
  const { toast } = useToast();
  const [formData, setFormData] = useState<Partial<Client>>(
    client || {
      id: "",
      name: "",
      contact: "",
      fileType: "Excel",
      fieldMapping: [{ clientField: "", systemField: "" }],
      fixedFields: [],
      combinedFields: [],
      orderGeneration: {
        enabled: false,
        prefix: "",
        incrementForEachLine: false,
        consecutive: 1,
      },
      filterField: "",
    }
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (
    section: keyof Client,
    index: number,
    field: string,
    value: any
  ) => {
    setFormData((prev) => {
      const newSection = [...((prev as any)[section] || [])];
      newSection[index] = { ...newSection[index], [field]: value };
      return { ...prev, [section]: newSection };
    });
  };

  const addNestedItem = (section: keyof Client, newItem: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [section]: [...(prev[section] || []), newItem],
    }));
  };

  const removeNestedItem = (section: keyof Client, index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      [section]: prev[section].filter((_: any, i: number) => i !== index),
    }));
  };

  const handleOrderGenerationChange = (
    field: keyof NonNullable<Client["orderGeneration"]>,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      orderGeneration: {
        ...prev.orderGeneration!,
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = { ...formData };

    if (!finalData.id) {
      finalData.id = finalData.name!.toLowerCase().replace(/\s+/g, "-");
    }

    if (client) {
      updateClient(finalData as Client);
      toast({
        title: "Cliente actualizado",
        description: `${finalData.name} ha sido actualizado.`,
      });
    } else {
      addClient(finalData as Client);
      toast({
        title: "Cliente agregado",
        description: `${finalData.name} ha sido agregado.`,
      });
    }
    router.push("/clients");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Detalles del cliente</CardTitle>
          <CardDescription>
            Información básica sobre el cliente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del cliente</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Correo de contacto</Label>
              <Input
                id="contact"
                name="contact"
                type="email"
                value={formData.contact}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fileType">Tipo de archivo</Label>
              <Select
                name="fileType"
                onValueChange={(value) => handleSelectChange("fileType", value)}
                value={formData.fileType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a file type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Excel">Excel</SelectItem>
                  <SelectItem value="CSV">CSV</SelectItem>
                  <SelectItem value="JSON">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filterField">Campo de filtro (Opcional)</Label>
              <Input
                id="filterField"
                name="filterField"
                value={formData.filterField || ""}
                onChange={handleInputChange}
                placeholder="Codigo de producto, categoría, etc."
              />
              <p className="text-sm text-muted-foreground">
                Si se proporciona, el usuario tendrá que seleccionar un valor de
                esta columna para procesar los datos.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Accordion type="multiple" className="w-full space-y-4">
        <AccordionItem value="item-1" className="border rounded-lg">
          <AccordionTrigger className="px-6">
            Generación automática de pedidos
          </AccordionTrigger>
          <AccordionContent className="px-6 pt-4">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="order-generation-enabled"
                  checked={formData.orderGeneration?.enabled}
                  onCheckedChange={(checked) =>
                    handleOrderGenerationChange("enabled", checked)
                  }
                />
                <Label htmlFor="order-generation-enabled">
                  Habilitar generación automática de número de pedido
                </Label>
              </div>
              {formData.orderGeneration?.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="order-prefix">Prefijo</Label>
                    <Input
                      id="order-prefix"
                      value={formData.orderGeneration.prefix}
                      onChange={(e) =>
                        handleOrderGenerationChange("prefix", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="order-consecutive">Número inicial</Label>
                    <Input
                      id="order-consecutive"
                      type="number"
                      value={formData.orderGeneration.consecutive}
                      onChange={(e) =>
                        handleOrderGenerationChange(
                          "consecutive",
                          parseInt(e.target.value, 10)
                        )
                      }
                    />
                  </div>
                  <div className="flex items-center space-x-2 col-span-full">
                    <Switch
                      id="order-increment"
                      checked={formData.orderGeneration.incrementForEachLine}
                      onCheckedChange={(checked) =>
                        handleOrderGenerationChange(
                          "incrementForEachLine",
                          checked
                        )
                      }
                    />
                    <Label htmlFor="order-increment">
                      Incrementar por cada línea (si está deshabilitado,
                      incrementa por archivo)
                    </Label>
                  </div>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2" className="border rounded-lg">
          <AccordionTrigger className="px-6">Campos fijos</AccordionTrigger>
          <AccordionContent className="px-6 pt-4">
            {formData.fixedFields?.map((field, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2 items-center"
              >
                <Select
                  onValueChange={(value) =>
                    handleNestedChange("fixedFields", index, "fieldName", value)
                  }
                  value={field.fieldName}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Campo del sistema" />
                  </SelectTrigger>
                  <SelectContent>
                    {systemFields.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Valor fijo"
                  value={field.fieldValue}
                  onChange={(e) =>
                    handleNestedChange(
                      "fixedFields",
                      index,
                      "fieldValue",
                      e.target.value
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeNestedItem("fixedFields", index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                addNestedItem("fixedFields", { fieldName: "", fieldValue: "" })
              }
            >
              <ListPlus className="mr-2 h-4 w-4" />
              Agregar campo fijo
            </Button>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3" className="border rounded-lg">
          <AccordionTrigger className="px-6">
            Campos combinados
          </AccordionTrigger>
          <AccordionContent className="px-6 pt-4">
            {formData.combinedFields?.map((field, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2 items-center"
              >
                <Input
                  placeholder="Nombre del nuevo campo"
                  value={field.name}
                  onChange={(e) =>
                    handleNestedChange(
                      "combinedFields",
                      index,
                      "name",
                      e.target.value
                    )
                  }
                />
                <Input
                  placeholder="Formato, p.ej., {{{COL1}}} - {{{COL2}}}"
                  value={field.format}
                  onChange={(e) =>
                    handleNestedChange(
                      "combinedFields",
                      index,
                      "format",
                      e.target.value
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeNestedItem("combinedFields", index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                addNestedItem("combinedFields", { name: "", format: "" })
              }
            >
              <Combine className="mr-2 h-4 w-4" />
              Agregar campo combinado
            </Button>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-4" className="border rounded-lg">
          <AccordionTrigger className="px-6">Mapeo de campos</AccordionTrigger>
          <AccordionContent className="px-6 pt-4">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2 font-medium">
              <Label>Campo del cliente</Label>
              <Label>Campo del sistema</Label>
            </div>
            {formData.fieldMapping?.map((mapping, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2 items-center"
              >
                <Input
                  placeholder="e.g., product_id"
                  value={mapping.clientField}
                  onChange={(e) =>
                    handleNestedChange(
                      "fieldMapping",
                      index,
                      "clientField",
                      e.target.value
                    )
                  }
                />
                <Select
                  onValueChange={(value) =>
                    handleNestedChange(
                      "fieldMapping",
                      index,
                      "systemField",
                      value
                    )
                  }
                  value={mapping.systemField}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select system field" />
                  </SelectTrigger>
                  <SelectContent>
                    {systemFields.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeNestedItem("fieldMapping", index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                addNestedItem("fieldMapping", {
                  clientField: "",
                  systemField: "",
                })
              }
            >
              <ArrowRightLeft className="mr-2 h-4 w-4" />
              Agregar mapeo
            </Button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <CardFooter className="flex justify-end px-0">
        <Button type="submit">
          <Save className="mr-2 h-4 w-4" />
          {client ? "Actualizar cliente" : "Guardar cliente"}
        </Button>
      </CardFooter>
    </form>
  );
}
