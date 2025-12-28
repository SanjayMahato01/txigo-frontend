"use client"

import { useState, useEffect } from "react";
import { CheckCircle2, ChevronRight, ArrowLeft, AlertCircle } from "lucide-react";
import ProfileSection from "@/components/driver/ProfileSection";
import FleetsSection from "@/components/driver/FleetsSection";
import DocumentsSection from "@/components/driver/DocumentsSection";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SectionType = 'profile' | 'fleet' | 'document';

const DocumentsUploadPage = () => {
  const [activeSection, setActiveSection] = useState<SectionType | null>(null);
  const [completedSections, setCompletedSections] = useState<SectionType[]>([]);
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right'>('right');
  const [errorSections, setErrorSections] = useState<SectionType[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchDriverStatus = async () => {
      try {
        const formData = localStorage.getItem('driverFormData');
        if (!formData) throw new Error('No driver data found');

        const { phone } = JSON.parse(formData);
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/getDriverByPhone/${phone}`);
        if (!response.ok) throw new Error('Failed to fetch driver status');

        const data = await response.json();
        
        if (data.driver.failerSection) {
          const failedSection = data.driver.failerSection.toLowerCase() as SectionType;
          setErrorSections([failedSection]);
          
          if (!completedSections.includes(failedSection)) {
            setActiveSection(failedSection);
          }
        }

        const completed: SectionType[] = [];
        if (data.driver.verificationStage === 'completed' || data.driver.verificationStage === 'submit') {
          completed.push('profile', 'fleet', 'document');
        } else {
          if (data.driver.documents?.dlNo && data.driver.documents?.aadharNo && data.driver.documents?.panNo) {
            completed.push('document');
          }
          if (data.driver.vehicle?.rcNo && data.driver.vehicle?.carImage?.front) {
            completed.push('fleet');
          }
          if (data.driver.name && data.driver.city && data.driver.phone) {
            completed.push('profile');
          }
        }

        setCompletedSections(completed);
        
        if (data.driver.status === 'active') {
          router.push('/driver/dashboard');
        } else if (data.driver.status === 'incomplete' && !data.driver.failerSection) {
          router.push('/driver/documents');
        }
      } catch (err) {
        console.error("Error fetching driver status:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDriverStatus();
  }, [router]);

  const handleSectionClick = (section: SectionType) => {
    setTransitionDirection('right');
    setActiveSection(section);
    setErrorSections(prev => prev.filter(s => s !== section));
  };

  const handleBackClick = () => {
    setTransitionDirection('left');
    setActiveSection(null);
  };

  const markSectionComplete = (section: SectionType) => {
    if (!completedSections.includes(section)) {
      setCompletedSections([...completedSections, section]);
    }
    setErrorSections(prev => prev.filter(s => s !== section));
    handleBackClick();
  };

  const handleSubmitAll = async () => {
    try {
      const driverProfileDataString = localStorage.getItem('driverProfileData');
      if (!driverProfileDataString) {
        alert("No profile data found!");
        return;
      }

      const driverProfileData: { phone?: string } = JSON.parse(driverProfileDataString);
      
      if (!driverProfileData.phone) {
        alert("Phone number not found in profile data!");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/driver/updateVerificationStage/${driverProfileData.phone}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to update verification stage');
      }

      alert("Application submitted successfully!");
      router.push("/driver/waiting")
    } catch (error) {
      console.error("Submission error:", error);
      alert(`Submission failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const getAnimationClass = (section: SectionType) => {
    if (activeSection === null) {
      return completedSections.includes(section) 
        ? 'animate-fade-in' 
        : 'animate-fade-in';
    }
    return activeSection === section 
      ? transitionDirection === 'right' 
        ? 'animate-slide-in-right' 
        : 'animate-slide-in-left'
      : 'hidden';
  };

  const getSectionStyle = (section: SectionType) => {
    if (errorSections.includes(section)) {
      return 'border-red-500 bg-red-50/70';
    }
    if (completedSections.includes(section)) {
      return 'border-green-500 bg-green-50/70';
    }
    return 'border-gray-300 bg-white/70';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen h-screen bg-cover bg-center bg-no-repeat">
      <div className="min-h-screen flex items-center justify-center p-4 bg-black/30 backdrop-blur-md">
        <div className="w-full max-w-4xl rounded-2xl overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 bg-white backdrop-blur-lg rounded-2xl shadow-2xl border border-white/30" />
            
            <div className="relative p-6 space-y-6">
              {activeSection ? (
                <button 
                  onClick={handleBackClick}
                  className="absolute top-6 left-6 flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors z-10"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Back</span>
                </button>
              ) : (
                <button className="absolute top-6 left-6 flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors z-10">
                  <Link href="/driver/referral-code" className="flex items-center">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back</span>
                  </Link>
                </button>
              )}

              <div className={`text-center ${activeSection ? 'pt-10' : ''}`}>
                <h1 className="text-3xl font-bold text-gray-800">Driver Information</h1>
                <p className="text-gray-800">Complete your profile to start driving</p>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${(completedSections.length / 3) * 100}%` }}
                ></div>
              </div>

              {completedSections.length > 0 && (
                <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{completedSections.length} of 3 sections completed</span>
                </div>
              )}

              {!activeSection && (
                <div className="space-y-4">
                  <button
                    onClick={() => handleSectionClick('profile')}
                    className={`w-full p-6 text-left rounded-xl border transition-all hover:shadow-md flex justify-between items-center ${getSectionStyle('profile')} backdrop-blur-sm`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold">Profile Information</h2>
                        {errorSections.includes('profile') && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-gray-600">
                        {errorSections.includes('profile') ? "Please fix the errors in your profile" : "Tell us about yourself"}
                      </p>
                    </div>
                    {completedSections.includes('profile') ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <ChevronRight className="w-6 h-6 text-gray-400" />
                    )}
                  </button>

                  <button
                    onClick={() => handleSectionClick('fleet')}
                    className={`w-full p-6 text-left rounded-xl border transition-all hover:shadow-md flex justify-between items-center ${getSectionStyle('fleet')} backdrop-blur-sm`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold">Fleet Information</h2>
                        {errorSections.includes('fleet') && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-gray-600">
                        {errorSections.includes('fleet') ? "Please fix the errors in your vehicle info" : "Add your vehicle details"}
                      </p>
                    </div>
                    {completedSections.includes('fleet') ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <ChevronRight className="w-6 h-6 text-gray-400" />
                    )}
                  </button>

                  <button
                    onClick={() => handleSectionClick('document')}
                    className={`w-full p-6 text-left rounded-xl border transition-all hover:shadow-md flex justify-between items-center ${getSectionStyle('document')} backdrop-blur-sm`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold">Documents</h2>
                        {errorSections.includes('document') && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-gray-600">
                        {errorSections.includes('document') ? "Please fix the errors in your documents" : "Upload required documents"}
                      </p>
                    </div>
                    {completedSections.includes('document') ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <ChevronRight className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                </div>
              )}

              <div className="overflow-hidden">
                <div className={getAnimationClass('profile')}>
                  {activeSection === 'profile' && (
                    <ProfileSection
                      completed={completedSections.includes('profile')}
                      onComplete={() => markSectionComplete('profile')}
                     
                    />
                  )}
                </div>

                <div className={getAnimationClass('fleet')}>
                  {activeSection === 'fleet' && (
                    <FleetsSection
                      completed={completedSections.includes('fleet')}
                      onComplete={() => markSectionComplete('fleet')}
                      
                    />
                  )}
                </div>

                <div className={getAnimationClass('document')}>
                  {activeSection === 'document' && (
                    <DocumentsSection
                      completed={completedSections.includes('document')}
                      onComplete={() => markSectionComplete('document')}
                     
                    />
                  )}
                </div>
              </div>

              {!activeSection && completedSections.length === 3 && (
                <div className="pt-4">
                  <button
                    onClick={handleSubmitAll}
                    className="w-full py-3 bg-green-600/90 hover:bg-green-700/90 text-white rounded-xl transition-colors flex items-center justify-center gap-2 backdrop-blur-sm border border-white/20 shadow-lg"
                  >
                    Submit Application
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentsUploadPage;