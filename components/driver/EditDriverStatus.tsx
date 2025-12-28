'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface Plan {
  _id: string;
  name: string;
  price: number;
  gst: number;
  commission: number;
  penalty: number;
}

const EditDriverStatus = ({ id }: { id: string }) => {
  const [status, setStatus] = useState('pending');
  const [failureReason, setFailureReason] = useState('');
  const [failureSection, setFailureSection] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [driverEmail, setDriverEmail] = useState('');
  const [pilotType, setPilotType] = useState('');
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverById/${id}`);
        const data = await res.json();
        const driver = data.driver;
        setStatus(driver?.status || 'pending');
        setFailureReason(driver?.failerMessage || '');
        setFailureSection(driver?.failerSection || '');
        setDriverEmail(driver?.email || '');
        setPilotType(driver?.pilotType || '');
      } catch (error) {
        toast.error('Failed to fetch driver data');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchPlans = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/getAllDriverPlans`);
        const data = await res.json();
        setPlans(data.plans || []);
      } catch (error) {
        toast.error('Failed to fetch plans');
      }
    };

    if (id) {
      fetchDriverData();
      fetchPlans();
    }
  }, [id]);

  const sendStatusEmail = async () => {
    try {
      let subject = '';
      let statusText = '';

      switch(status) {
        case 'block':
          subject = 'Your Account Has Been Blocked';
          statusText = 'blocked';
          break;
        case 'incomplete':
          subject = 'Your Account Is Incomplete';
          statusText = 'marked as incomplete';
          break;
        case 'failed':
          subject = 'Your Account Verification Failed';
          statusText = 'failed verification';
          break;
        default:
          return;
      }

      const res = await fetch('/api/send-block-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: driverEmail,
          subject,
          text: `Your driver account has been ${statusText}. Reason: ${failureReason}\nSection needing attention: ${failureSection}`,
          html: `
            <p>Your driver account has been ${statusText}.</p>
            <p>Reason: ${failureReason}</p>
            <p>Section needing attention: ${failureSection}</p>
          `,
        }),
      });

      if (!res.ok) throw new Error('Failed to send email');
    } catch (err) {
      console.error('Error sending email:', err);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      if ((status === 'block' || status === 'incomplete' || status === 'failed') && !failureSection) {
        toast.error('Please select a failure section');
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateDriverStatus/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status, 
          failerMessage: failureReason,
          failerSection: failureSection 
        }),
      });

      if (!res.ok) throw new Error('Failed to update status');

      if ((status === 'block' || status === 'incomplete' || status === 'failed') && driverEmail) {
        await sendStatusEmail();
      }

      toast.success('Driver status updated successfully!');
    } catch (err) {
      toast.error('Error updating status');
    }
  };

  const handlePlanUpdate = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver2/setPilotType`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId: id, planId: pilotType }),
      });

      if (!res.ok) throw new Error('Failed to update pilot plan');

      toast.success('Pilot plan updated successfully!');
    } catch (err) {
      toast.error('Error updating pilot plan');
    }
  };

  if (isLoading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-xl mt-10 p-6 shadow-lg rounded-lg space-y-4 bg-white">
      <h2 className="text-xl font-bold mb-4">Edit Driver Status</h2>

      {/* Status Field */}
      <div>
        <label className="block font-medium mb-1">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border rounded px-3 py-2"
        >
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="block">Block</option>
          <option value="incomplete">Incomplete</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Failure Details */}
      {(status === 'block' || status === 'incomplete' || status === 'failed') && (
        <>
          <div>
            <label className="block font-medium mb-1">Failure Section</label>
            <select
              value={failureSection}
              onChange={(e) => setFailureSection(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select section</option>
              <option value="profile">Profile</option>
              <option value="document">Document</option>
              <option value="fleet">Fleet</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1">Failure Reason</label>
            <input
              type="text"
              value={failureReason}
              onChange={(e) => setFailureReason(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="Enter reason for status change"
              required
            />
          </div>
        </>
      )}

      {/* Pilot Plan Selection */}
      <div>
        <label className="block font-medium mb-1">Pilot Plan</label>
        <select
          value={pilotType}
          onChange={(e) => setPilotType(e.target.value)}
          className="w-full border rounded px-3 py-2"
        >
          <option value="">Select Plan</option>
          {plans.map((plan) => (
            <option key={plan._id} value={plan._id}>
              {plan.name} - ₹{plan.price}
            </option>
          ))}
        </select>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4">
        <button
          onClick={handleStatusUpdate}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Update Status
        </button>
        <button
          onClick={handlePlanUpdate}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Update Pilot Plan
        </button>
      </div>
    </div>
  );
};

export default EditDriverStatus;
