"use client"
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface BlogCategory {
  _id: string;
  categoryName: string;
  pinNumber: number;
  metaData: string;
  createdAt: string;
}

const BlogCategory = () => {
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<BlogCategory | null>(null);
  const [formData, setFormData] = useState({
    categoryName: '',
    pinNumber: '',
    metaData: ''
  });
  const router = useRouter();

  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_baseURL,
  });

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/blog-categories/categories');
      setCategories(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission for edits only
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMode || !currentCategory) return;
    
    try {
      setLoading(true);
      setError('');

      // Update existing category
      await api.put(`/api/blog-categories/categories/${currentCategory._id}`, formData);

      // Reset form and refresh data
      setFormData({ categoryName: '', pinNumber: '', metaData: '' });
      setEditMode(false);
      setCurrentCategory(null);
      fetchCategories();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Set up edit mode
  const handleEdit = (category: BlogCategory) => {
    setEditMode(true);
    setCurrentCategory(category);
    setFormData({
      categoryName: category.categoryName,
      pinNumber: category.pinNumber.toString(),
      metaData: category.metaData
    });
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      try {
        setLoading(true);
        await api.delete(`/api/blog-categories/categories/${id}`);
        fetchCategories();
      } catch (err) {
        setError('Failed to delete category');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Blog Categories</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Edit Form (only shown when in edit mode) */}
      {editMode && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4">Edit Category</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2" htmlFor="categoryName">
                Category Name
              </label>
              <input
                type="text"
                id="categoryName"
                name="categoryName"
                value={formData.categoryName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2" htmlFor="pinNumber">
                Pin Number
              </label>
              <input
                type="number"
                id="pinNumber"
                name="pinNumber"
                value={formData.pinNumber}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2" htmlFor="metaData">
                Meta Data
              </label>
              <textarea
                id="metaData"
                name="metaData"
                value={formData.metaData}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setFormData({ categoryName: '', pinNumber: '', metaData: '' });
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Update'} Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories List Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">All Categories</h2>
          <span className="text-gray-500">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </span>
        </div>

        {loading && categories.length === 0 ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : categories.length === 0 ? (
          <p className="text-gray-500">No categories found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category Name
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Pin #
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b border-gray-200">
                      {category.categoryName}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {category.pinNumber}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {new Date(category.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category._id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogCategory;