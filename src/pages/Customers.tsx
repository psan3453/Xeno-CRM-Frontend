import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

interface Customer {
  id: string | number;
  name: string;
  email: string;
  city: string;
  totalSpent: number;
  lastPurchaseDate: string;
}

interface CustomersResponse {
  customers: Customer[];
  totalPages: number;
  currentPage: number;
  totalCustomers?: number;
}

const itemsPerPage = 6;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatCurrency = (value: number) =>
  Number.isFinite(value) ? currencyFormatter.format(value) : "-";

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value || "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

function CustomerTableSkeleton() {
  return (
    <>
      {Array.from({ length: itemsPerPage }).map((_, index) => (
        <TableRow key={index}>
          {Array.from({ length: 5 }).map((__, cellIndex) => (
            <TableCell key={cellIndex}>
              <div className="h-4 w-full max-w-[180px] animate-pulse rounded bg-muted" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export default function Customers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCustomers() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await api.get<CustomersResponse>("/customers", {
          params: {
            page: currentPage,
            limit: itemsPerPage,
            ...(appliedSearch ? { search: appliedSearch } : {}),
          },
          signal: controller.signal,
        });

        setCustomers(response.data.customers);
        setCurrentPage(response.data.currentPage);
        setTotalPages(Math.max(1, response.data.totalPages));
        setTotalCustomers(response.data.totalCustomers ?? null);
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch customers", requestError);
        setCustomers([]);
        setError("Unable to load customers. Please try again later.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchCustomers();

    return () => {
      controller.abort();
    };
  }, [appliedSearch, currentPage]);

  const handleFilter = () => {
    setAppliedSearch(searchTerm.trim());
    setCurrentPage(1);
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      handleFilter();
    }
  };

  const resultStart = customers.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const resultEnd = customers.length > 0 ? resultStart + customers.length - 1 : 0;
  const resultTotal = totalCustomers ?? customers.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground mt-1">Manage and view your customer base.</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Customer Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search customers..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                }}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
            <Button variant="outline" onClick={handleFilter} disabled={isLoading}>
              Filter
            </Button>
          </div>

          {error ? (
            <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Last Purchase</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <CustomerTableSkeleton />
                ) : customers.length > 0 ? (
                  customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell className="text-muted-foreground">{customer.email}</TableCell>
                      <TableCell>{customer.city}</TableCell>
                      <TableCell className="font-medium text-foreground">{formatCurrency(customer.totalSpent)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(customer.lastPurchaseDate)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              {isLoading
                ? "Loading customers..."
                : `Showing ${resultStart} to ${resultEnd} of ${resultTotal} customers`}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={isLoading || currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={isLoading || currentPage >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
