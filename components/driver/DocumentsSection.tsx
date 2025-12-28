"use client";
import { useState, useRef, ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronRight, FileText, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DocumentsSectionProps {
  completed: boolean;
  onComplete: () => void;
}

const DocumentsSection = ({ completed, onComplete }: DocumentsSectionProps) => {
  const [documentData, setDocumentData] = useState({
    dlNo: "",
    dlFront: "",
    dlBack: "",
    aadharNo: "",
    aadharFront: "",
    aadharBack: "",
    panNo: "",
    panFront: "",
    panBack: ""
  });

  const [previewImages, setPreviewImages] = useState({
    dlFrontImage: '',
    dlBackImage: '',
    aadharFrontImage: '',
    aadharBackImage: '',
    panFrontImage: '',
    panBackImage: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRefs = {
    dlFrontImage: useRef<HTMLInputElement>(null),
    dlBackImage: useRef<HTMLInputElement>(null),
    aadharFrontImage: useRef<HTMLInputElement>(null),
    aadharBackImage: useRef<HTMLInputElement>(null),
    panFrontImage: useRef<HTMLInputElement>(null),
    panBackImage: useRef<HTMLInputElement>(null),
  };

  // Generate random filename with original extension

  // Load data from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDriverData = localStorage.getItem('driverFormData');
      if (savedDriverData) {
        const parsedData = JSON.parse(savedDriverData);
        setDocumentData(prev => ({
          ...prev,
          dlNo: parsedData.documents?.dlNo || "",
          dlFront: parsedData.documents?.dlImage?.front || "",
          dlBack: parsedData.documents?.dlImage?.back || "",
          aadharNo: parsedData.documents?.aadharNo || "",
          aadharFront: parsedData.documents?.aadharImage?.front || "",
          aadharBack: parsedData.documents?.aadharImage?.back || "",
          panNo: parsedData.documents?.panNo || "",
          panFront: parsedData.documents?.panImage?.front || "",
          panBack: parsedData.documents?.panImage?.back || ""
        }));
      }
    }
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, field: keyof typeof fileInputRefs) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        alert('Only JPG/PNG images are allowed');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setPreviewImages(prev => ({ ...prev, [field]: result }));
        
        // Update the corresponding document field
        if (field === 'dlFrontImage') {
          setDocumentData(prev => ({ ...prev, dlFront: result }));
        } else if (field === 'dlBackImage') {
          setDocumentData(prev => ({ ...prev, dlBack: result }));
        } else if (field === 'aadharFrontImage') {
          setDocumentData(prev => ({ ...prev, aadharFront: result }));
        } else if (field === 'aadharBackImage') {
          setDocumentData(prev => ({ ...prev, aadharBack: result }));
        } else if (field === 'panFrontImage') {
          setDocumentData(prev => ({ ...prev, panFront: result }));
        } else if (field === 'panBackImage') {
          setDocumentData(prev => ({ ...prev, panBack: result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (field: keyof typeof fileInputRefs) => {
    fileInputRefs[field].current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    setDocumentData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

 const handleSubmit = async () => {
  if (
    !documentData.dlNo ||
    !documentData.dlFront ||
    !documentData.dlBack ||
    !documentData.aadharNo ||
    !documentData.aadharFront ||
    !documentData.aadharBack ||
    !documentData.panNo ||
    !documentData.panFront ||
    !documentData.panBack
  ) {
    alert('Please fill all document numbers and upload all required images');
    return;
  }

  setIsSubmitting(true);

  try {
    const savedData = JSON.parse(localStorage.getItem('driverFormData') || '{}');
    const phone = savedData.phone;

    if (!phone) {
      throw new Error('Phone number not found');
    }

    const formData = new FormData();
    formData.append('phone', phone);
    formData.append('dlNo', documentData.dlNo);
    formData.append('aadharNo', documentData.aadharNo);
    formData.append('panNo', documentData.panNo);

    // Helper function to handle both new and existing files
    const appendFile = async (dataUrl: string, fieldName: string) => {
      if (dataUrl.startsWith('data:')) {
        // Convert data URL to blob
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        formData.append('documentImages', blob, `${fieldName}.jpg`);
      } else if (dataUrl.startsWith('http')) {
       
        formData.append(fieldName, dataUrl);
      }
    };

    // Append all files
    await appendFile(documentData.dlFront, 'dl-front');
    await appendFile(documentData.dlBack, 'dl-back');
    await appendFile(documentData.aadharFront, 'aadhar-front');
    await appendFile(documentData.aadharBack, 'aadhar-back');
    await appendFile(documentData.panFront, 'pan-front');
    await appendFile(documentData.panBack, 'pan-back');

    const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateDocumentsClient`, {
      method: 'PUT',
      body: formData
    });
   
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update documents');
    }

    const result = await response.json();

    // Update local storage
    const updatedData = {
      ...savedData,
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
      }
    };
    localStorage.setItem('driverFormData', JSON.stringify(updatedData));
    
    onComplete();

  } catch (error: any) {
    console.error('Error saving documents:', error);
    alert(error.message || 'Failed to save documents. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};

  return (
 <div className="space-y-6 text-black">
  <div className="flex items-center space-x-4">
    <div className={`p-3 rounded-full ${completed ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}>
      <FileText className="w-5 h-5" />
    </div>
    <div>
      <h2 className="font-semibold text-2xl">Documents Upload</h2>
      <p className="text-gray-600">Upload all required documents to complete your application</p>
    </div>
  </div>

  <div className="space-y-6">
    {/* DL Section */}
    <div className="space-y-4">
      <h4 className="font-medium">Driver License</h4>
      <div className="space-y-2">
        <Label>DL Number*</Label>
        <Input 
          value={documentData.dlNo}
          onChange={(e) => handleInputChange(e, 'dlNo')}
          className="bg-gray-100 text-black border-gray-300 focus:border-black"
          placeholder="Enter DL number"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>DL Front Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.dlFrontImage}
            onChange={(e) => handleFileChange(e, 'dlFrontImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('dlFrontImage')}
          >
            {previewImages.dlFrontImage || documentData.dlFront ? (
              <img 
                src={previewImages.dlFrontImage || documentData.dlFront} 
                alt="DL Front Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload DL front image</p>
              </>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <Label>DL Back Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.dlBackImage}
            onChange={(e) => handleFileChange(e, 'dlBackImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('dlBackImage')}
          >
            {previewImages.dlBackImage || documentData.dlBack ? (
              <img 
                src={previewImages.dlBackImage || documentData.dlBack} 
                alt="DL Back Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload DL back image</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Aadhar Section */}
    <div className="space-y-4">
      <h4 className="font-medium">Aadhar Card</h4>
      <div className="space-y-2">
        <Label>Aadhar Number*</Label>
        <Input 
          value={documentData.aadharNo}
          onChange={(e) => handleInputChange(e, 'aadharNo')}
          className="bg-gray-100 text-black border-gray-300 focus:border-black"
          placeholder="Enter Aadhar number"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Aadhar Front Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.aadharFrontImage}
            onChange={(e) => handleFileChange(e, 'aadharFrontImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('aadharFrontImage')}
          >
            {previewImages.aadharFrontImage || documentData.aadharFront ? (
              <img 
                src={previewImages.aadharFrontImage || documentData.aadharFront} 
                alt="Aadhar Front Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload Aadhar front image</p>
              </>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Aadhar Back Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.aadharBackImage}
            onChange={(e) => handleFileChange(e, 'aadharBackImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('aadharBackImage')}
          >
            {previewImages.aadharBackImage || documentData.aadharBack ? (
              <img 
                src={previewImages.aadharBackImage || documentData.aadharBack} 
                alt="Aadhar Back Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload Aadhar back image</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* PAN Section */}
    <div className="space-y-4">
      <h4 className="font-medium">PAN Card</h4>
      <div className="space-y-2">
        <Label>PAN Number*</Label>
        <Input 
          value={documentData.panNo}
          onChange={(e) => handleInputChange(e, 'panNo')}
          className="bg-gray-100 text-black border-gray-300 focus:border-black"
          placeholder="Enter PAN number"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>PAN Front Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.panFrontImage}
            onChange={(e) => handleFileChange(e, 'panFrontImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('panFrontImage')}
          >
            {previewImages.panFrontImage || documentData.panFront ? (
              <img 
                src={previewImages.panFrontImage || documentData.panFront} 
                alt="PAN Front Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload PAN front image</p>
              </>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <Label>PAN Back Side*</Label>
          <input
            type="file"
            ref={fileInputRefs.panBackImage}
            onChange={(e) => handleFileChange(e, 'panBackImage')}
            accept="image/jpeg, image/png"
            className="hidden"
          />
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            onClick={() => triggerFileInput('panBackImage')}
          >
            {previewImages.panBackImage || documentData.panBack ? (
              <img 
                src={previewImages.panBackImage || documentData.panBack} 
                alt="PAN Back Preview" 
                className="h-32 object-contain mb-2"
              />
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm text-gray-600">Click to upload PAN back image</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="pt-4">
      <Button 
        className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 text-white"
        onClick={handleSubmit}
        disabled={
          isSubmitting ||
          !documentData.dlNo ||
          !documentData.dlFront ||
          !documentData.dlBack ||
          !documentData.aadharNo ||
          !documentData.aadharFront ||
          !documentData.aadharBack ||
          !documentData.panNo ||
          !documentData.panFront ||
          !documentData.panBack
        }
      >
        {isSubmitting ? (
          'Submitting...'
        ) : completed ? (
          <>
            Update Documents
            <CheckCircle2 className="w-5 h-5 ml-2" />
          </>
        ) : (
          <>
            Complete Documents Upload
            <ChevronRight className="w-5 h-5 ml-2" />
          </>
        )}
      </Button>
    </div>

    <div className="text-center text-sm text-gray-600">
      <p>Required: DL, Aadhar, and PAN numbers with front & back images for each</p>
    </div>
  </div>
</div>
  );
};

export default DocumentsSection;