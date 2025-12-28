'use client';

import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { format } from 'date-fns';

interface InvoiceEmail {
  _id: string;
  name: string;
  date: string;
  amount: number;
  pdfUrl: string;
  createdAt: string;
}

const InvoiceEmailHistory = () => {
  const [emails, setEmails] = useState<InvoiceEmail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/invoiceEmail`);
        if (!res.ok) throw new Error('Failed to fetch invoice emails');
        const data = await res.json();
        setEmails(data);
      } catch (err: any) {
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredEmails = emails.filter(email =>
    email.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="mt-10">
      <CardContent className="p-4">
        <h2 className="text-xl font-bold mb-4">Invoice Email History</h2>

        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4"
        />

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>PDF</TableHead>
                  <TableHead>Sent At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmails.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>No matching records found.</TableCell>
                  </TableRow>
                ) : (
                  filteredEmails.map((email) => (
                    <TableRow key={email._id}>
                      <TableCell>{email.name}</TableCell>
                      <TableCell>{email.date}</TableCell>
                      <TableCell>₹{email.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <a
                         href={`${process.env.NEXT_PUBLIC_baseURL}${email.pdfUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          View
                        </a>
                      </TableCell>
                      <TableCell>{format(new Date(email.createdAt), 'dd MMM yyyy, hh:mm a')}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InvoiceEmailHistory;
