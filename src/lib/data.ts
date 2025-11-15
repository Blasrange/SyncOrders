// ========================= TIPOS =========================

/** Cliente del sistema */
export type Client = {
  id: string;
  name: string;
  contact: string;
  fileType: "CSV" | "JSON" | "Excel";
  fieldMapping: { clientField: string; systemField: string }[];
  fixedFields?: { fieldName: string; fieldValue: string }[];
  combinedFields?: { name: string; format: string }[];
  orderGeneration?: {
    enabled: boolean;
    prefix: string;
    incrementForEachLine: boolean;
    consecutive: number;
  };
  filterField?: string;
};

/** Producto del sistema */
export type Product = {
  id: string;
  name: string;
  sku: string;
};

/** Orden procesada */
export type Order = {
  id: string;
  [key: string]: any;
};

// ========================= CONSTANTES =========================

/** Campos estándar del sistema para órdenes/exportación */
export const systemFields: string[] = [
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

// ========================= MOCKS / DATOS DE EJEMPLO =========================

/** Clientes de ejemplo para pruebas/desarrollo */
export const mockClients: Client[] = [
  {
    id: "quala",
    name: "Quala",
    contact: "contact@quala.com",
    fileType: "Excel",
    fieldMapping: [
      { clientField: "CODIGO", systemField: "SKU" },
      { clientField: "DESCRIPCION", systemField: "REFERENCE" },
      { clientField: "CANTIDAD SOLICITADA", systemField: "QTY" },
      { clientField: "UM", systemField: "UOM_CODE" },
      { clientField: "DIA RECEPCION", systemField: "SERVICE_DATE" },
      { clientField: "PRIORIDAD", systemField: "PRIORITY" },
      { clientField: "OBSERVACIONES", systemField: "NOTE" },
    ],
    fixedFields: [
      { fieldName: "CUSTOMER_CODE", fieldValue: "CUST-QUALA-001" },
      { fieldName: "QUALITY_STATE", fieldValue: "Available" },
    ],
    combinedFields: [],
    orderGeneration: {
      enabled: true,
      prefix: "SALIDA DE PEDIDO QUALA N\\. ",
      incrementForEachLine: true,
      consecutive: 6837,
    },
    filterField: "OBSERVACIONES",
  },
  // Puedes agregar más clientes de ejemplo aquí
  // {
  //   id: "cofradia",
  //   name: "Cofradia",
  //   contact: "admin@cofradia.com",
  //   fileType: "CSV",
  //   fieldMapping: [ ... ],
  //   ...
  // },
];
