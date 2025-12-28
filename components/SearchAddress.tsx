'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Loader2, History, X, ChevronLeft } from 'lucide-react';
import { popularLocations } from '@/data';
import { useIsMobile } from '@/hooks/use-mobile'; // Assuming you have this hook

interface AddressSearchProps {
  placeholder?: string;
  onSelect?: (value: string, raw?: any) => void;
  onChanget?: (value: string) => void;
  searchResultWidth?: string;
  countryCode?: string;
  value?: string;
  maxRecentSearches?: number;
  showPopular?: boolean;
  popularDistricts?: { district: string; state: string }[];
  popularTitle?: string;
}

export default function SearchAddress({
  placeholder = 'Search address...',
  onSelect,
  searchResultWidth = 'w-96',
  countryCode = 'in',
  value,
  maxRecentSearches = 5,
  showPopular = true,
  popularDistricts,
  popularTitle = 'Popular Cities'
}: AddressSearchProps) {
  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();
  const [showMobileModal, setShowMobileModal] = useState(false);

  // Load recent searches from localStorage on component mount
  useEffect(() => {
    const savedSearches = localStorage.getItem('addressRecentSearches');
    if (savedSearches) {
      try {
        setRecentSearches(JSON.parse(savedSearches));
      } catch (e) {
        console.error('Failed to parse recent searches', e);
      }
    }
  }, []);

  const addToRecentSearches = (address: string) => {
    setRecentSearches(prev => {
      // Remove if already exists and add to beginning
      const updated = [
        address,
        ...prev.filter(item => item !== address)
      ].slice(0, maxRecentSearches);

      // Save to localStorage
      localStorage.setItem('addressRecentSearches', JSON.stringify(updated));
      return updated;
    });
  };

  const fetchAddresses = async (searchQuery: string) => {
    if (!searchQuery || !apiKey) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
          searchQuery
        )}&filter=countrycode:${countryCode}&limit=10&apiKey=${apiKey}`
      );
      const data = await response.json();
      const filtered = data.features?.filter((item: any) => item.properties.formatted) || [];
      setResults(filtered);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (query.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        fetchAddresses(query);
      }, 500);
    } else {
      setResults([]);
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [query]);

  const formatAddress = (place: any) => place.properties.formatted;

  const handleSelect = (place: any) => {
    const formatted = formatAddress(place);
    setSelected(formatted);
    setQuery('');
    setResults([]);
    addToRecentSearches(formatted);
    onSelect?.(formatted, place);
    if (isMobile) {
      setShowMobileModal(false);
    }
  };

  const handleSelectRecent = (address: string) => {
    setSelected(address);
    setQuery('');
    setResults([]);
    onSelect?.(address);
    if (isMobile) {
      setShowMobileModal(false);
    }
  };

  const handleSelectPopular = (district: string, state: string) => {
    const formatted = `${district}, ${state}`;
    setSelected(formatted);
    setQuery('');
    setResults([]);
    addToRecentSearches(formatted);
    onSelect?.(formatted);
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

  useEffect(() => {
    if (value) {
      setSelected(value);
    }
  }, [value]);

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('addressRecentSearches');
  };

  const renderSearchResults = () => {
    return (
      <div className="w-full bg-white rounded-md shadow-lg overflow-hidden border border-gray-200 text-left">
        {query === '' ? (
          <>
            {/* Recent Searches Section */}
            {recentSearches.length > 0 && (
              <>
                <div className="px-4 py-2 text-sm text-gray-600 flex items-center justify-between border-b">
                  <div className="flex items-center">
                    <History className="h-4 w-4 mr-2 text-blue-500" />
                    <span className="text-left">Recent Searches</span>
                  </div>
                  <button
                    onClick={clearRecentSearches}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                  >
                    Clear
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentSearches.map((address, idx) => (
                    <div
                      key={`recent-${idx}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectRecent(address)}
                      className="px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer text-left"
                    >
                      {address}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Popular Locations Section */}
            <div className="border-t">
              <div className="px-4 py-2 text-sm text-gray-600 border-b text-left">
                {popularTitle}
              </div>
              <div className="divide-y divide-gray-100">
                {popularDistricts ? (
                  popularDistricts.map((districtItem, idx) => {
                    const label = `${districtItem.district}, ${districtItem.state}`;
                    return (
                      <div
                        key={`popular-${idx}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectPopular(districtItem.district, districtItem.state)}
                        className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 cursor-pointer text-left"
                      >
                        {label}
                      </div>
                    );
                  })
                ) : (
                  popularLocations.map((location, idx) => {
                    const firstDistrict = location.popularDistricts[0];
                    const label = `${firstDistrict.district}, ${firstDistrict.state}`;
                    return (
                      <div
                        key={`popular-loc-${idx}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectPopular(firstDistrict.district, firstDistrict.state)}
                        className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 cursor-pointer text-left"
                      >
                        {label}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {results.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {results.map((place, idx) => (
                  <div
                    key={`${place.properties.place_id}-${idx}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(place)}
                    className="px-4 py-2 text-sm hover:bg-gray-50 cursor-pointer text-left"
                  >
                    {formatAddress(place)}
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-2 text-sm text-gray-500 text-left">
                {query.length < 3
                  ? 'Keep typing to search...'
                  : 'No addresses found. Try a different search term.'}
              </div>
            )}
          </>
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
          autoComplete="off"
          className="w-full pr-8 rounded-none border-x-0 border-t-0 border-b-2 border-b-gray-300 focus-visible:ring-0 focus-visible:border-b-primary focus-visible:border-b-2"
        />
        {(isLoading || (selected || query)) && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-gray-500 pointer-events-none" />
            ) : (
              <X
                className="h-4 w-4 text-gray-500 cursor-pointer hover:text-gray-700"
                onClick={(e) => {
                  e.preventDefault();
                  setQuery('');
                  setSelected('');
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Desktop version */}
      {!isMobile && isFocused && !selected && (
        <div className="absolute z-50 mt-1 w-full"> {/* Same width as input */}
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