import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Order } from '@/lib/data';

interface OrdersTableProps {
  orders: Order[];
}

export function OrdersTable({ orders }: OrdersTableProps) {
  if (orders.length === 0) {
    return null;
  }

  // Define the columns you want to display and in what order
  const displayedColumns = ['SKU', 'REFERENCE', 'QTY', 'UOM_CODE', 'SERVICE_DATE', 'CUSTOMER_CODE', 'QUALITY_STATE', 'PRIORITY', 'NOTE'];

  return (
    <ScrollArea className="h-[500px] w-full">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow>
            {displayedColumns.map((key) => (
              <TableHead key={key}>{key.replace(/_/g, ' ')}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              {displayedColumns.map((key) => (
                <TableCell key={key}>
                  {order[key]?.toString() ?? ''}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
