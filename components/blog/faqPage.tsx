"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface FaqItem {
  title: string;
  description: string;
}

interface PageFaq {
  _id?: string;
  pageName: string;
  url: string;
  content: FaqItem[];
}

interface FaqEditorPageProps {
  pageName: string;
  url: string;
}

const FaqEditorPage = ({ pageName, url }: FaqEditorPageProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [isNewPage, setIsNewPage] = useState(false);
  const [formData, setFormData] = useState<PageFaq>({
    pageName: pageName,
    url: url,
    content: []
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async (urlToFetch: string) => {
    if (!urlToFetch) {
      setIsNewPage(true);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/url/${urlToFetch}`);
      const data = response.data;
      
      setFormData({
        _id: data._id,
        pageName: data.pageName || pageName,
        url: data.url || urlToFetch,
        content: Array.isArray(data.content) ? data.content : []
      });
      setIsNewPage(false);
      setEditMode(false);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setIsNewPage(true);
        setFormData({
          pageName: pageName,
          url: urlToFetch,
          content: []
        });
      } else {
        setError('Failed to fetch FAQ data');
        console.error('Fetch error:', err);
        setIsNewPage(true);
        setFormData({
          pageName: pageName,
          url: urlToFetch,
          content: []
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(url);
  }, [url]);

  const handleFaqItemChange = (index: number, field: keyof FaqItem, value: string) => {
    const newContent = [...(formData.content || [])];
    newContent[index] = { ...newContent[index], [field]: value };
    setFormData(prev => ({ ...prev, content: newContent }));
  };

  const addFaqItem = () => {
    setFormData(prev => ({
      ...prev,
      content: [...(prev.content || []), { title: '', description: '' }]
    }));
  };

  const removeFaqItem = (index: number) => {
    if (!formData.content || formData.content.length <= 1) return;
    const newContent = formData.content.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, content: newContent }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      if (formData._id) {
        const response = await axios.put(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/${formData._id}`,
          {
            pageName: formData.pageName,
            url: formData.url,
            content: formData.content || []
          }
        );
        setFormData(response.data);
      } else {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq`,
          {
            pageName: formData.pageName,
            url: formData.url,
            content: formData.content || []
          }
        );
        setFormData({
          ...response.data,
          _id: response.data._id
        });
        setIsNewPage(false);
      }
      setEditMode(false);
      await fetchData(formData.url);
    } catch (err) {
      console.error('Save error:', err);
      setError(
        axios.isAxiosError(err) 
          ? err.response?.data?.error || 'Failed to save FAQ page'
          : 'Failed to save FAQ page'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isNewPage) {
      setFormData({
        pageName: pageName,
        url: url,
        content: []
      });
    } else {
      fetchData(url);
    }
    setEditMode(false);
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!formData._id) return;
    
    setIsDeleting(true);
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_baseURL}/api/pageFaq/${formData._id}`);
      router.push(`/admin/${pageName}Cabs/changeContent`); // Redirect to homepage or another appropriate page after deletion
    } catch (err) {
      console.error('Delete error:', err);
      setError(
        axios.isAxiosError(err) 
          ? err.response?.data?.error || 'Failed to delete FAQ page'
          : 'Failed to delete FAQ page'
      );
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
  };

  if (isLoading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Confirm Deletion</h2>
            <p className="mb-6">Are you sure you want to delete this FAQ page? This action cannot be undone.</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 rounded bg-gray-300 text-gray-800 hover:bg-gray-400 transition"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          {isNewPage ? 'Create New FAQ Page' : formData.pageName}
        </h1>
        {!editMode && !isNewPage && (
          <div className="flex space-x-2">
            <button
              onClick={() => setEditMode(true)}
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              Edit
            </button>
            <button
              onClick={handleDeleteClick}
              className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6">
          {error}
        </div>
      )}

      {editMode ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Page Name</label>
              <input
                type="text"
                value={formData.pageName}
                className="w-full px-3 py-2 border rounded-md bg-gray-100"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
              <input
                type="text"
                value={formData.url}
                className="w-full px-3 py-2 border rounded-md bg-gray-100"
                readOnly
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">FAQ Items</h2>
            {(formData.content || []).length === 0 ? (
              <p className="text-gray-500">No FAQ items yet. Add your first item below.</p>
            ) : (
              (formData.content || []).map((item, index) => (
                <div key={index} className="border p-4 rounded-md">
                  <div className="grid grid-cols-1 gap-4 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleFaqItemChange(index, 'title', e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        value={item.description}
                        onChange={(e) => handleFaqItemChange(index, 'description', e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        rows={3}
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFaqItem(index)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                    disabled={formData.content.length <= 1}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
            <button
              type="button"
              onClick={addFaqItem}
              className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition"
            >
              Add FAQ Item
            </button>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={handleCancel}
              className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 transition"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (isNewPage ? 'Create Page' : 'Save Changes')}
            </button>
          </div>
        </form>
      ) : isNewPage ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No FAQ content available for this URL</p>
          <button
            onClick={() => {
              setEditMode(true);
              setFormData(prev => ({
                ...prev,
                content: [{ title: '', description: '' }]
              }));
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Create New FAQ Page
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {(formData.content || []).length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No FAQ items to display</p>
              <button
                onClick={() => setEditMode(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Add FAQ Items
              </button>
            </div>
          ) : (
            (formData.content || []).map((item, index) => (
              <div key={index} className="border-b pb-6 last:border-b-0">
                <h2 className="text-xl font-semibold mb-2">{item.title}</h2>
                <p className="text-gray-600 whitespace-pre-line">{item.description}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default FaqEditorPage;