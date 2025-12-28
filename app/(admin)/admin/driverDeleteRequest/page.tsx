"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import toast from 'react-hot-toast';

interface DeleteRequest {
  _id: string;
  driver: {
    _id: string;
    driverName: string;
    driverEmail?: string;
    driverMobileNo?: string;
  };
  vendor: {
    _id: string;
    username: string;
  };
  reason: string;
  createdAt: string;
  processedAt?: string;
  status?: 'pending' | 'approved' | 'rejected';
}

interface ArchiveRecord {
  _id: string;
  driverName: string;
  driverEmail?: string;
  driverMobileNo?: string;
  deletionReason: string;
  requestedAt: string;
  deletedAt: string;
  driverVendor?: {
    _id: string;
    username: string;
  };
}

const formatDateTime = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleString(undefined, options);
};

export default function DeleteDriverRequest() {
  const [requests, setRequests] = useState<DeleteRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<DeleteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendors, setVendors] = useState<{_id: string, username: string}[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [archives, setArchives] = useState<ArchiveRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    fetchDeleteRequests();
    fetchVendors();
  }, []);
  
  useEffect(() => {
    filterRequests();
  }, [requests, selectedVendor, searchTerm]);

  const fetchDeleteRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/deleteDriverRequest/getAll`);
      const data = await response.json();
      if (data.success) {
        setRequests(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch delete requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendor/getAll`);
      const data = await response.json();
      if (data.success) {
        setVendors(data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch vendors');
    }
  };

  const fetchArchiveHistory = async () => {
    try {
      setHistoryLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/deleteDriverRequest/getArchiveDrivers`);
      const data = await response.json();
      if (data.success) {
        setArchives(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch archive history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    if (selectedVendor !== 'all') {
      filtered = filtered.filter(request => request.vendor._id === selectedVendor);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(request => 
        request.driver.driverName.toLowerCase().includes(term) || 
        request.reason.toLowerCase().includes(term)
      );
    }

    setFilteredRequests(filtered);
  };

  const openDeleteDialog = (requestId: string) => {
    setRequestToDelete(requestId);
    setDeleteDialogOpen(true);
  };

  const openHistoryDialog = async () => {
    setHistoryDialogOpen(true);
    await fetchArchiveHistory();
  };

  const handleDeleteRequest = async () => {
    if (!requestToDelete) return;
    
    try {
      setIsDeleting(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/deleteDriverRequest/remove/${requestToDelete}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (data.success) {
        toast.success('Delete request removed successfully');
        fetchDeleteRequests();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete request');
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setRequestToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Loading delete requests...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Driver Delete Requests</h1>
      
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col md:flex-row gap-4 flex-1">
          <div className="w-full md:w-1/3">
            <Select value={selectedVendor} onValueChange={setSelectedVendor}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                {vendors.map(vendor => (
                  <SelectItem key={vendor._id} value={vendor._id}>
                    {vendor.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="w-full md:w-2/3">
            <Input
              placeholder="Search by driver name or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <Button 
          variant="outline" 
          onClick={openHistoryDialog}
          className="ml-4"
        >
          View History
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Driver</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Request Timeline</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRequests.length > 0 ? (
              filteredRequests.map(request => (
                <TableRow key={request._id}>
                  <TableCell className="font-medium">
                    {request.driver.driverName}
                    {request.driver.driverEmail && (
                      <div className="text-sm text-muted-foreground">{request.driver.driverEmail}</div>
                    )}
                  </TableCell>
                  <TableCell>{request.vendor.username}</TableCell>
                  <TableCell>{request.reason}</TableCell>
                  <TableCell>
                    <div>Submitted: {formatDateTime(request.createdAt)}</div>
                    {request.processedAt && (
                      <div className="text-sm text-muted-foreground">
                        Processed: {formatDateTime(request.processedAt)}
                      </div>
                    )}
                    {request.status && (
                      <div className="text-xs mt-1">
                        <span className={`px-2 py-1 rounded-full ${
                          request.status === 'approved' ? 'bg-green-100 text-green-800' :
                          request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => openDeleteDialog(request._id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  {requests.length === 0 ? 'No delete requests found' : 'No matching requests found'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this request? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteRequest}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Deleted Drivers History</DialogTitle>
            <DialogDescription>
              View all previously deleted drivers and their details
            </DialogDescription>
          </DialogHeader>
          
          {historyLoading ? (
            <div className="flex justify-center items-center h-32">
              <p>Loading history...</p>
            </div>
          ) : archives.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver Name</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Deletion Reason</TableHead>
                  <TableHead>Timeline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {archives.map(archive => (
                  <TableRow key={archive._id}>
                    <TableCell className="font-medium">
                      {archive.driverName}
                    </TableCell>
                    <TableCell>
                      {archive.driverVendor?.username || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {archive.driverMobileNo && (
                        <div>{archive.driverMobileNo}</div>
                      )}
                      {archive.driverEmail && (
                        <div className="text-sm text-muted-foreground">{archive.driverEmail}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {archive.deletionReason}
                    </TableCell>
                    <TableCell>
                      <div>Requested: {formatDateTime(archive.requestedAt)}</div>
                      <div className="text-sm text-muted-foreground">
                        Deleted: {formatDateTime(archive.deletedAt)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p>No deleted drivers found in archive</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}