'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Loader2, X, ChevronLeft } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface AirportSearchProps {
  placeholder?: string;
  onSelect?: (value: string, raw?: any) => void;
  searchResultWidth?: string;
}

const popularAirports = [
  'Indira Gandhi International Airport Delhi',
  'Kempegowda International Airport Bangalore',
  'Chennai International Airport',
  'Rajiv Gandhi International Airport Hyderabad',
  'Netaji Subhas Chandra Bose International Airport Kolkata',
];

export default function AirportSearch({
  placeholder = 'Search airport...',
  onSelect,
  searchResultWidth = 'w-96',
}: AirportSearchProps) {
  const [airportData, setAirportData] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>('');
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();
  const [showMobileModal, setShowMobileModal] = useState(false);

  useEffect(() => {
    const fetchAirports = async () => {
      try {
        setIsLoading(true);
        const startTime = Date.now();
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/airports/getAirports`);
        const data = await response.json();
        
        // Ensure loading shows for at least 500ms
        const elapsed = Date.now() - startTime;
        if (elapsed < 500) {
          await new Promise(resolve => setTimeout(resolve, 500 - elapsed));
        }
        
        setAirportData(data);
      } catch (error) {
        console.error('Error fetching airports:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAirports();
  }, []);

  useEffect(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      searchAirports(query);
    }, 500);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [query]);

  const searchAirports = (searchQuery: string) => {
    if (!searchQuery) {
      setResults([]);
      return;
    }

    const query = searchQuery?.toLowerCase().trim();

    const filteredResults = airportData?.filter((airport: any) => {
      if (airport?.code?.toLowerCase() === query) return true;
      if (airport?.name?.toLowerCase().includes(query)) return true;
      if (airport?.location?.toLowerCase().includes(query)) return true;
      if (airport?.state?.toLowerCase().includes(query)) return true;

      const combined = `${airport.code} ${airport.name} ${airport.location} ${airport.state} ${airport.pincode}`?.toLowerCase();
      return combined.includes(query);
    });

    setResults(filteredResults);
  };

  const formatAddress = (airport: any) => {
    return `${airport.name}, ${airport.state}, ${airport.location}`;
  };

  const handleSelect = (airport: any) => {
    const formatted = formatAddress(airport);
    setSelected(formatted);
    setQuery('');
    setResults([]);
    onSelect?.(formatted, airport);
    if (isMobile) {
      setShowMobileModal(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setSelected('');
  };

  const handleInputFocus = () => {
    setIsFocused(true);
    if (isMobile) {
      setShowMobileModal(true);
    }
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      if (!containerRef.current?.contains(document.activeElement)) {
        setIsFocused(false);
      }
    }, 200);
  };

  const handleStaticSelect = (airport: string) => {
    setSelected(airport);
    setQuery('');
    setResults([]);
    onSelect?.(airport);
    if (isMobile) {
      setShowMobileModal(false);
    }
  };

  const renderSearchResults = () => {
    return (
      <div className="w-full">
        {query === '' ? (
          <div className="bg-white rounded-md shadow-lg border border-gray-200 max-h-[70vh] overflow-auto">
            <div className="p-3 text-sm text-gray-600 font-medium border-b">
              Popular Airports
            </div>
            {popularAirports.map((airport, idx) => (
              <div
                key={`popular-${idx}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleStaticSelect(airport)}
                className="px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 cursor-pointer"
              >
                {airport}
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="bg-white rounded-md shadow-lg border border-gray-200 max-h-[70vh] overflow-auto">
            {results.map((place, idx) => (
              <div
                key={`result-${idx}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(place)}
                className="px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 cursor-pointer"
              >
                {formatAddress(place)}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-md shadow-lg border border-gray-200 p-4 text-sm text-gray-500">
            {query.length < 3
              ? 'Keep typing to search...'
              : 'No airports found. Try a different search term.'}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative">
        <Input
          ref={inputRef}
          placeholder={placeholder}
          value={selected || query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className="border-0 border-b-2 pr-8"
        />
        {isLoading ? (
          <div className="absolute inset-y-0 right-2 flex items-center">
            <Loader2 className="h-4 w-4 animate-spin text-gray-500 pointer-events-none" />
          </div>
        ) : (selected || query) && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            <X
              className="h-4 w-4 text-gray-500 cursor-pointer hover:text-gray-700"
              onClick={(e) => {
                e.preventDefault();
                setQuery('');
                setSelected('');
              }}
            />
          </div>
        )}
      </div>

      {/* Desktop version */}
      {!isMobile && isFocused && !selected && (
        <div className={`absolute z-50 mt-1 ${searchResultWidth}`}>
          {renderSearchResults()}
        </div>
      )}

      {/* Mobile modal */}
      {isMobile && showMobileModal && (
        <div className="fixed inset-0 z-50 bg-white p-4 overflow-y-auto">
          <div className="flex items-center mb-4">
            <button
              onClick={() => setShowMobileModal(false)}
              className="mr-2 p-1 rounded-full hover:bg-gray-100"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <div className="relative flex-1">
              <Input
                ref={inputRef}
                placeholder={placeholder}
                value={query}
                onChange={handleInputChange}
                autoFocus
                autoComplete="off"
                className="w-full pr-8"
              />
              {isLoading && (
                <div className="absolute inset-y-0 right-2 flex items-center">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-500 pointer-events-none" />
                </div>
              )}
            </div>
          </div>

          <div className="mt-2">
            {renderSearchResults()}
          </div>
        </div>
      )}
    </div>
  );
}