import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';

interface CorporateInvoice {
  _id: string;
  invoiceNo: string;
  companyName: string;
  date: string;
  totalPaid: number;
  pdfUrl: string;
  companyEmail?: string;
  gstNo: string;
  companyAddress: string;
}

export default function CorporateInvoiceManagement() {
  const [invoices, setInvoices] = useState<CorporateInvoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<CorporateInvoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<CorporateInvoice | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: '',
    message: '',
  });
  const router = useRouter()
  // Fetch invoices on component mount
  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/corporateInvoice`);
        setInvoices(response.data);
        setFilteredInvoices(response.data);
      } catch (error) {
        toast.error('Failed to fetch corporate invoices');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  // Filter invoices based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredInvoices(invoices);
    } else {
      const filtered = invoices.filter(
        (invoice) =>
          invoice.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.gstNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.date.includes(searchTerm)
      );
      setFilteredInvoices(filtered);
    }
  }, [searchTerm, invoices]);

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_baseURL}/api/corporateInvoice/${id}`);
      setInvoices(invoices.filter((invoice) => invoice._id !== id));
      toast.success('Corporate invoice deleted successfully');
    } catch (error) {
      toast.error('Failed to delete corporate invoice');
    }
  };

  const handleViewPDF = (pdfUrl: string) => {
    window.open(pdfUrl, '_blank');
  };

  const handleOpenEmailModal = (invoice: CorporateInvoice) => {
    setSelectedInvoice(invoice);
    setEmailData({
      subject: `Corporate Invoice #${invoice.invoiceNo}`,
      message: `Dear ${invoice.companyName},\n\nPlease find attached your corporate invoice #${invoice.invoiceNo} (GST: ${invoice.gstNo}).\n\nThank you for your business!\n\nBest regards,\nYour Company`
    });
    setShowEmailModal(true);
  };

  const handleCloseEmailModal = () => {
    setShowEmailModal(false);
    setEmailSending(false);
    setSelectedInvoice(null);
    setEmailData({
      subject: '',
      message: '',
    });
  };

  const handleSendEmail = async () => {
    if (!selectedInvoice?.companyEmail) {
      toast.error('No company email address found');
      return;
    }

    setEmailSending(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/corporateInvoice/send-email`, {
        invoiceId: selectedInvoice._id,
        to: selectedInvoice.companyEmail,
        subject: emailData.subject,
        message: emailData.message,
        pdfUrl: selectedInvoice.pdfUrl,
      });

      if (response.data.success) {
        toast.success(response.data.message || 'Email sent successfully');
        handleCloseEmailModal();
      } else {
        toast.error(response.data?.error || 'Failed to send email');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error ||
        error.response?.data?.message ||
        'Failed to send email');
    } finally {
      setEmailSending(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (loading) {
    return <div className="p-4">Loading corporate invoices...</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Corporate Invoice Management</h1>
        <Button onClick={() => router.push('/admin/invoice/invoiceHistory')}>
          View History
        </Button>
      </div>

      <div className="mb-4">
        <Input
          placeholder="Search by invoice number, company name, GST number, or date..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice No</TableHead>
              <TableHead>Company Name</TableHead>
              <TableHead>GST No</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice) => (
                <TableRow key={invoice._id}>
                  <TableCell className="font-medium">
                    {invoice.invoiceNo}
                  </TableCell>
                  <TableCell>{invoice.companyName}</TableCell>
                  <TableCell>{invoice.gstNo}</TableCell>
                  <TableCell>{formatDate(invoice.date)}</TableCell>
                  <TableCell>{formatCurrency(invoice.totalPaid)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleViewPDF(`${process.env.NEXT_PUBLIC_baseURL}${invoice.pdfUrl}`)}
                        >
                          View PDF
                        </DropdownMenuItem>
                        {invoice.companyEmail && (
                          <DropdownMenuItem
                            onClick={() => handleOpenEmailModal(invoice)}
                          >
                            Send Email
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDelete(invoice._id)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No corporate invoices found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {showEmailModal && selectedInvoice && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Send Corporate Invoice via Email</h2>

            <div className="space-y-4">
              <div>
                <Label>To:</Label>
                <Input
                  value={selectedInvoice.companyEmail || ''}
                  disabled
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Subject:</Label>
                <Input
                  value={emailData.subject}
                  onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Message:</Label>
                <Textarea
                  value={emailData.message}
                  onChange={(e) => setEmailData({ ...emailData, message: e.target.value })}
                  className="mt-1 h-32"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={handleCloseEmailModal}>
                  Cancel
                </Button>
                <Button onClick={handleSendEmail} disabled={emailSending}>
                  {emailSending ? 'Sending...' : 'Send Email'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}