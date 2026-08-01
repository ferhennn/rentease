import Link from "next/link"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatCurrency } from "@/lib/format"
import type { Tenant } from "../queries"

export function TenantTable({ tenants }: { tenants: Tenant[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Room</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead className="text-right">Monthly Rent</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((tenant) => (
            <TableRow key={tenant.id} className="cursor-pointer">
              <TableCell className="font-medium">
                <Link href={`/tenants/${tenant.id}`} className="block">
                  {tenant.room_number}
                </Link>
              </TableCell>
              <TableCell>
                <Link href={`/tenants/${tenant.id}`} className="block">
                  {tenant.full_name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {tenant.phone}
              </TableCell>
              <TableCell className="text-right">
                {formatCurrency(tenant.monthly_rent)}
              </TableCell>
              <TableCell>
                <StatusBadge status={tenant.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
