"use client"
import FaqEditorPage from '@/components/blog/faqPage';
import { useState, useEffect } from 'react';

interface City {
  _id: string;
  zone: string;
  city: {
    cityName: string;
    title: string;
    price: string;
  };
}

interface ContentItem {
  title: string;
  description: string;
}

interface PageContentPayload {
  _id?: string;
  pageName: string;
  url: string;
  content: ContentItem[];
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

export default function TempoTravellerChangeContent() {
  const [allCities, setAllCities] = useState<City[]>([]);
  const [filteredCities, setFilteredCities] = useState<City[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<City | null>(null);
  const [formData, setFormData] = useState<ContentItem[]>([
    { title: '', description: '' },
    { title: '', description: '' },
    { title: '', description: '' }
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [existingContent, setExistingContent] = useState<PageContentPayload | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setIsFetching(true);
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/oneWayCabs/get-city`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: ApiResponse<City[]> = await response.json();

        if (data?.data) {
          const validCities = data.data
            .filter(city => city?.city?.title)
            .map(city => ({
              ...city,
              city: {
                ...city.city,
                title: city.city.title.replace(/one way taxi/gi, '').trim()
              }
            }));
          setAllCities(validCities);
          setFilteredCities(validCities);
        }
      } catch (error) {
        console.error('Error fetching cities:', error);
        setMessage('Failed to fetch city data');
      } finally {
        setIsFetching(false);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredCities(allCities);
    } else {
      const searchLower = searchTerm.toLowerCase();
      const filtered = allCities.filter(city =>
        city.city.title.toLowerCase().includes(searchLower)
      );
      setFilteredCities(filtered);
    }
  }, [searchTerm, allCities]);

  const handleSelectChange = async (city: City) => {
    if (!city?.city?.title) return;

    setSelectedOption(city);
    setSearchTerm(city.city.title);
    setShowDropdown(false);

    const cleanTitle = city.city.title
      .toLowerCase()
      .replace(/one way taxi/gi, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-to-/g, '-to-')
      .replace(/-+/g, '-');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/page-content/check?pageName=tempoTraveller&url=${cleanTitle}`);
      const data: ApiResponse<PageContentPayload> = await response.json();

      if (data.success && data.data) {
        setExistingContent(data.data);
        const contentCopy = [...formData];
        data.data.content.forEach((item, index) => {
          if (index < contentCopy.length) {
            contentCopy[index] = item;
          }
        });
        setFormData(contentCopy);
      } else {
        setExistingContent(null);
        setFormData([
          { title: '', description: '' },
          { title: '', description: '' },
          { title: '', description: '' }
        ]);
      }
    } catch (error) {
      console.error('Error checking existing content:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, index: number) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = [...prev];
      newData[index] = {
        ...newData[index],
        [name]: value
      };
      return newData;
    });
  };

  const handleInputFocus = () => {
    setShowDropdown(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption?.city?.title) return;

    setIsLoading(true);
    setMessage('');

    try {
      const cleanTitle = selectedOption.city.title
        .toLowerCase()
        .replace(/one way taxi/gi, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-to-/g, '-to-')
        .replace(/-+/g, '-');

      const payload: PageContentPayload = {
        pageName: "tempoTraveller",
        url: cleanTitle,
        content: formData.filter(item => item.title || item.description)
      };

      const endpoint = existingContent ? 'update-by-url' : 'create';
      const method = existingContent ? 'PUT' : 'POST';

      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/page-content/${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse<PageContentPayload> = await response.json();

      if (data.success && data.data) {
        setMessage(existingContent ? 'Page content updated successfully!' : 'Page content created successfully!');
        setExistingContent(data.data);
      } else {
        setMessage(data.message || 'An error occurred');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingContent?._id) return;

    const confirmDelete = window.confirm('Are you sure you want to delete this page content?');
    if (!confirmDelete) return;

    setIsDeleting(true);
    setMessage('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/page-content/${existingContent._id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();

      if (data.success) {
        setMessage('Page content deleted successfully!');
        setExistingContent(null);
        setFormData([
          { title: '', description: '' },
          { title: '', description: '' },
          { title: '', description: '' }
        ]);
      } else {
        setMessage(data.message || 'Failed to delete content');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
       <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Create tempoTraveller Page Content</h1>

      <div className="mb-6">
        <label className="block mb-2 font-medium">Search and Select City Route:</label>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedOption(null);
              setExistingContent(null);
            }}
            onFocus={handleInputFocus}
            placeholder="Search by route title (e.g., 'Daman to Surat')"
            className="w-full p-2 border rounded"
            disabled={isFetching}
          />
          {isFetching ? (
            <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg p-2">
              Loading cities...
            </div>
          ) : showDropdown && searchTerm && (
            <ul className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg max-h-60 overflow-auto">
              {filteredCities.length > 0 ? (
                filteredCities.map((city) => (
                  <li
                    key={city._id}
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleSelectChange(city)}
                  >
                    {city.city.title}
                  </li>
                ))
              ) : (
                <li className="p-2 text-gray-500">No matching routes found</li>
              )}
            </ul>
          )}
        </div>

        {selectedOption && (
          <div className="mt-4 p-3 bg-gray-50 rounded">
            <p className="font-medium">Selected Route: {selectedOption.city.title}</p>
            <p>Price: ₹{selectedOption.city.price}</p>
            <p>Zone: {selectedOption.zone}</p>
            {existingContent && (
              <p className="text-green-600 mt-2">Existing content found - you can update it below</p>
            )}
          </div>
        )}
      </div>

      {selectedOption && (
        <form onSubmit={handleSubmit} className="space-y-8">
          {formData.map((item, index) => (
            <div key={index} className="border p-4 rounded-lg">
              <div className="mb-4">
                <label className="block mb-2 font-medium">Title {index + 1}:</label>
                <input
                  type="text"
                  name="title"
                  value={item.title}
                  onChange={(e) => handleInputChange(e, index)}
                  className="w-full p-2 border rounded"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Description {index + 1}:</label>
                <textarea
                  name="description"
                  value={item.description}
                  onChange={(e) => handleInputChange(e, index)}
                  rows={4}
                  className="w-full p-2 border rounded"
                />
              </div>
            </div>
          ))}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className={`px-4 py-2 rounded text-white ${isLoading ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isLoading
                ? existingContent
                  ? 'Updating...'
                  : 'Creating...'
                : existingContent
                  ? 'Update Page Content'
                  : 'Create Page Content'}
            </button>

            {existingContent && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className={`px-4 py-2 rounded text-white ${isDeleting ? 'bg-red-300' : 'bg-red-600 hover:bg-red-700'}`}
              >
                {isDeleting ? 'Deleting...' : 'Delete Page Content'}
              </button>
            )}
          </div>

          {message && (
            <p className={`mt-2 p-2 rounded ${message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {message}
            </p>
          )}
        </form>
      )}
    </div>

    <FaqEditorPage url={searchTerm} pageName='tempoTraveller'/>
    </>
 
  );
}