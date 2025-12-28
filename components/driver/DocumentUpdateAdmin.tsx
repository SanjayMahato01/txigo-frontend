"use client";
import { useState, useRef, ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, FileText, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DocumentsUpdateSectionProps {
  id: string;
}

const DocumentUploadField = ({ 
  label,
  preview,
  inputRef,
  onChange,
  fieldName
}: {
  label: string;
  preview: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  fieldName: string;
}) => (
  <div className="space-y-2">
    <Label className="text-black">{label}</Label>
    <input
      type="file"
      ref={inputRef}
      onChange={onChange}
      accept="image/jpeg, image/png"
      className="hidden"
      id={fieldName}
    />
    <label
      htmlFor={fieldName}
      className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
    >
      {preview ? (
        <img 
          src={preview} 
          alt={`${label} Preview`} 
          className="h-32 object-contain mb-2"
        />
      ) : (
        <>
          <Upload className="w-8 h-8 text-gray-600 mb-2" />
          <p className="text-sm text-gray-700">Click to upload {label.toLowerCase()}</p>
        </>
      )}
    </label>
  </div>
);

const DocumentsUpdateSection = ({ id }: DocumentsUpdateSectionProps) => {
  const [documentData, setDocumentData] = useState({
    dlNo: "",
    dlFront: "",
    dlBack: "",
    aadharNo: "",
    aadharFront: "",
    aadharBack: "",
    panNo: "",
    panFront: "",
    panBack: "",
    verified: "pending"
  });

  const [previewImages, setPreviewImages] = useState({
    dlFrontImage: '',
    dlBackImage: '',
    aadharFrontImage: '',
    aadharBackImage: '',
    panFrontImage: '',
    panBackImage: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("pending");
  
  const fileInputRefs = {
    dlFrontImage: useRef<HTMLInputElement>(null),
    dlBackImage: useRef<HTMLInputElement>(null),
    aadharFrontImage: useRef<HTMLInputElement>(null),
    aadharBackImage: useRef<HTMLInputElement>(null),
    panFrontImage: useRef<HTMLInputElement>(null),
    panBackImage: useRef<HTMLInputElement>(null),
  };

  const verificationOptions = ["pending", "accepted", "rejected"];

  // Fetch driver data
  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverById/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch driver data');
        }
        const data = await response.json();
        
        if (data.driver?.documents) {
          setDocumentData({
            dlNo: data.driver.documents.dlNo || "",
            dlFront: data.driver.documents.dlImage?.front || "",
            dlBack: data.driver.documents.dlImage?.back || "",
            aadharNo: data.driver.documents.aadharNo || "",
            aadharFront: data.driver.documents.aadharImage?.front || "",
            aadharBack: data.driver.documents.aadharImage?.back || "",
            panNo: data.driver.documents.panNo || "",
            panFront: data.driver.documents.panImage?.front || "",
            panBack: data.driver.documents.panImage?.back || "",
            verified: data.driver.verified || "pending"
          });
          setVerificationStatus(data.driver.verified || "pending");
        }
      } catch (error) {
        console.error('Error fetching driver data:', error);
        toast.error("Failed to load driver documents");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchDriverData();
    }
  }, [id]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, field: keyof typeof fileInputRefs) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast.error('Only JPG/PNG images are allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('File size should be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreviewImages(prev => ({ ...prev, [field]: result }));
      
      // Update the corresponding document field
      const fieldMap = {
        dlFrontImage: { dlFront: result },
        dlBackImage: { dlBack: result },
        aadharFrontImage: { aadharFront: result },
        aadharBackImage: { aadharBack: result },
        panFrontImage: { panFront: result },
        panBackImage: { panBack: result }
      };

      setDocumentData(prev => ({
        ...prev,
        ...fieldMap[field]
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    setDocumentData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleSelectChange = (value: string) => {
    setVerificationStatus(value);
  };

  const handleSubmit = async () => {
    const missingFields = [
      !documentData.dlNo && "DL Number",
      !documentData.dlFront && "DL Front Image",
      !documentData.dlBack && "DL Back Image",
      !documentData.aadharNo && "Aadhar Number",
      !documentData.aadharFront && "Aadhar Front Image",
      !documentData.aadharBack && "Aadhar Back Image",
      !documentData.panNo && "PAN Number",
      !documentData.panFront && "PAN Front Image",
      !documentData.panBack && "PAN Back Image"
    ].filter(Boolean);

    if (missingFields.length > 0) {
      toast.error(`Please fill all required fields: ${missingFields.join(', ')}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateDocuments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          documents: {
            dlNo: documentData.dlNo,
            dlImage: {
              front: documentData.dlFront,
              back: documentData.dlBack
            },
            aadharNo: documentData.aadharNo,
            aadharImage: {
              front: documentData.aadharFront,
              back: documentData.aadharBack
            },
            panNo: documentData.panNo,
            panImage: {
              front: documentData.panFront,
              back: documentData.panBack
            }
          },
          verified: verificationStatus
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update documents');
      }

      toast.success('Documents updated successfully');

    } catch (error: any) {
      console.error('Error saving documents:', error);
      toast.error(error.message || 'Failed to save documents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6 text-black">
      <div className="flex items-center space-x-4">

        <div>
          <h2 className="font-semibold text-2xl text-black">Driver Documents</h2>
          <p className="text-gray-700">Update driver documents and verification status</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* DL Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-black">Driver License</h4>
          <div className="space-y-2">
            <Label className="text-black">DL Number*</Label>
            <Input 
              value={documentData.dlNo}
              onChange={(e) => handleInputChange(e, 'dlNo')}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              placeholder="Enter DL number"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DocumentUploadField
              label="DL Front Side*"
              preview={previewImages.dlFrontImage || documentData.dlFront}
              inputRef={fileInputRefs.dlFrontImage}
              onChange={(e) => handleFileChange(e, 'dlFrontImage')}
              fieldName="dlFrontImage"
            />
            <DocumentUploadField
              label="DL Back Side*"
              preview={previewImages.dlBackImage || documentData.dlBack}
              inputRef={fileInputRefs.dlBackImage}
              onChange={(e) => handleFileChange(e, 'dlBackImage')}
              fieldName="dlBackImage"
            />
          </div>
        </div>

        {/* Aadhar Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-black">Aadhar Card</h4>
          <div className="space-y-2">
            <Label className="text-black">Aadhar Number*</Label>
            <Input 
              value={documentData.aadharNo}
              onChange={(e) => handleInputChange(e, 'aadharNo')}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              placeholder="Enter Aadhar number"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DocumentUploadField
              label="Aadhar Front Side*"
              preview={previewImages.aadharFrontImage || documentData.aadharFront}
              inputRef={fileInputRefs.aadharFrontImage}
              onChange={(e) => handleFileChange(e, 'aadharFrontImage')}
              fieldName="aadharFrontImage"
            />
            <DocumentUploadField
              label="Aadhar Back Side*"
              preview={previewImages.aadharBackImage || documentData.aadharBack}
              inputRef={fileInputRefs.aadharBackImage}
              onChange={(e) => handleFileChange(e, 'aadharBackImage')}
              fieldName="aadharBackImage"
            />
          </div>
        </div>

        {/* PAN Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-black">PAN Card</h4>
          <div className="space-y-2">
            <Label className="text-black">PAN Number*</Label>
            <Input 
              value={documentData.panNo}
              onChange={(e) => handleInputChange(e, 'panNo')}
              className="bg-gray-100 text-black border-gray-400 focus:border-black"
              placeholder="Enter PAN number"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DocumentUploadField
              label="PAN Front Side*"
              preview={previewImages.panFrontImage || documentData.panFront}
              inputRef={fileInputRefs.panFrontImage}
              onChange={(e) => handleFileChange(e, 'panFrontImage')}
              fieldName="panFrontImage"
            />
            <DocumentUploadField
              label="PAN Back Side*"
              preview={previewImages.panBackImage || documentData.panBack}
              inputRef={fileInputRefs.panBackImage}
              onChange={(e) => handleFileChange(e, 'panBackImage')}
              fieldName="panBackImage"
            />
          </div>
        </div>

        {/* Verification Status */}
        <div className="space-y-2">
          <Label className="text-black">Verification Status</Label>
          <Select
            value={verificationStatus}
            onValueChange={handleSelectChange}
          >
            <SelectTrigger className="bg-gray-100 text-black border-gray-400 focus:border-black">
              <SelectValue placeholder="Select verification status" />
            </SelectTrigger>
            <SelectContent>
              {verificationOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="pt-4 flex justify-end space-x-4">
          <Button
            variant="outline"
            className="py-6 text-lg"
            onClick={() => window.location.reload()}
          >
            Cancel
          </Button>
          <Button
            className={`py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white ${
              isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              'Saving...'
            ) : (
              <>
                Save Changes
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
};

export default DocumentsUpdateSection;