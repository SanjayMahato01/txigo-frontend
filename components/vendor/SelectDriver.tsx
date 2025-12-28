import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Driver {
  _id: string;
  driverName: string;
  driverMobileNo: string;
  vehicleType?: string;
  // ... other driver properties
}

interface VendorCar {
  _id: string;
  carType: string;
  carModal: string;
  carVarient: string;
  sitCapacity: string;
  carNumber: string;
  order?: string; // Reference to Order
  vendor: string; // Reference to Vendor
}

interface AssignDriverModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssign: (data: {
    driverId: string;
    orderId: string;
    fleetId?: string;
  }) => Promise<void>;
  orderId?: string;
  vendorId: string;
  currentAssignment?: {
    driverId?: string;
    fleetId?: string;
  };
}

const AssignDriverModal = ({
  open,
  onOpenChange,
  onAssign,
  orderId,
  vendorId,
  currentAssignment
}: AssignDriverModalProps) => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [cars, setCars] = useState<VendorCar[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string | null>(currentAssignment?.driverId || null);
  const [selectedCar, setSelectedCar] = useState<string | undefined>(currentAssignment?.fleetId || undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch available drivers (not currently assigned to any order)
      const driversResponse = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/myDriver/activeDriverVendors/${vendorId}`
      );
      const driversData = await driversResponse.json();

      // Fetch available cars (not currently assigned to any order)
      const carsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_baseURL}/api/vendorCar/getVendorCars/${vendorId}`
      );
      const carsData = await carsResponse.json();

      if (!driversResponse.ok || !carsResponse.ok) {
        throw new Error(
          driversData.message || carsData.message || "Failed to fetch data"
        );
      }

      setDrivers(driversData.data);
      setCars(carsData.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedDriver || !orderId) return;

    try {
      setLoading(true);
      setError(null);
      
      await onAssign({
        driverId: selectedDriver,
        orderId: orderId,
        fleetId: selectedCar
      });
      
      // Close the modal
      onOpenChange(false);
    } catch (err) {
      console.error("Error assigning driver:", err);
      setError(err instanceof Error ? err.message : "Failed to assign driver");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Assign Resources
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="py-4 text-center">Loading resources...</div>
        )}

        {error && (
          <div className="py-4 text-center text-red-500">{error}</div>
        )}

        <div className="space-y-6">
          {/* Driver Selection */}
          <div className="space-y-4">
            <Label>Select Driver*</Label>
            {drivers.length === 0 ? (
              <div className="text-sm text-muted-foreground p-2 border rounded">
                No available drivers
              </div>
            ) : (
              <RadioGroup
                value={selectedDriver || ''}
                onValueChange={setSelectedDriver}
                className="space-y-3"
              >
                {drivers.map((driver) => (
                  <Card 
                    key={driver._id} 
                    className={`p-4 cursor-pointer transition-colors ${
                      selectedDriver === driver._id 
                        ? 'border-primary bg-primary/5' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedDriver(driver._id)}
                  >
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem
                        value={driver._id}
                        id={`driver-${driver._id}`}
                        className="h-5 w-5"
                      />
                      <div className="flex-1">
                        <Label htmlFor={`driver-${driver._id}`} className="text-base font-medium">
                          {driver.driverName}
                        </Label>
                        <div className="text-sm text-muted-foreground mt-1 space-y-1">
                          <div>{driver.driverMobileNo}</div>
                          {driver.vehicleType && <div>Preferred: {driver.vehicleType}</div>}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </RadioGroup>
            )}
          </div>

          {/* Fleet Selection */}
          <div className="space-y-4">
            <Label>Select Fleet (Optional)</Label>
            {cars.length === 0 ? (
              <div className="text-sm text-muted-foreground p-2 border rounded">
                No available fleets
              </div>
            ) : (
              <Select 
                value={selectedCar} 
                onValueChange={(value) => setSelectedCar(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a fleet" />
                </SelectTrigger>
                <SelectContent>
                  {cars.map((car) => (
                    <SelectItem key={car._id} value={car._id}>
                      {car.carModal} ({car.carNumber}) - {car.carType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setError(null);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedDriver || loading}
          >
            {loading ? "Assigning..." : "Confirm Assignment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssignDriverModal;