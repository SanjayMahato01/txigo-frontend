import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

interface EditVendorModalProps {
  vendor: {
    _id: string;
    username: string;
    password: string;
    email: string;
    phone: string;
    isVerified: boolean;
    fullName: string;
    BusinessName: string;
    BusinessAddress: string;
    city: string;
    state: string;
    pinCode: string;
    tradeLicense: string;
    gstNumber: string;
    PanNumber: string;
    AadharNumber: string;
  };
  field: string;
  open: boolean;
  onClose: () => void;
  onSave: (id: string, field: string, value: string) => Promise<any>; // Updated return type
}

export const EditVendorModal = ({ vendor, field, open, onClose, onSave }: EditVendorModalProps) => {
  const [value, setValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Reset the value whenever the field or modal opens
    setValue(vendor[field as keyof typeof vendor]?.toString() || '');
  }, [field, vendor, open]);

  const fieldLabels: Record<string, string> = {
    fullName: 'Full Name',
    BusinessName: 'Business Name',
    email: 'Email',
    phone: 'Phone',
    password: 'Password',
    gstNumber: 'GST Number',
    PanNumber: 'PAN Number',
    tradeLicense: 'Trade License',
    AadharNumber: 'Aadhar Number',
    BusinessAddress: 'Business Address',
    city: 'City',
    state: 'State',
    pinCode: 'Pin Code'
  };

  const handleSave = async () => {
    if (!value.trim()) {
      toast.error('Please enter a value');
      return;
    }

    setIsLoading(true);
    try {
      await onSave(vendor._id, field, value);
      toast.success(`${fieldLabels[field] || field} updated successfully!`);
      onClose();
    } catch (error) {
      console.error('Error updating vendor:', error);
      toast.error(`Failed to update ${fieldLabels[field] || field}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogTitle></DialogTitle>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {fieldLabels[field] || field}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={`Enter ${fieldLabels[field] || field}`}
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};