"use client"

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface Blog {
  _id: string;
  urlEndpoint: string;
  orderNumber: string;
  categoryOrderNumber: string;
  blogTitle: string,
  visiblity: boolean;
  author: string;
  metaData: string;
  tags: string[];
  blogItems: Array<{
    heading: string;
    image?: {
      url: string;
      height: string;
      altTag: string;
    };
  }>;
  views: number;
  likes: number;
  category: {
    _id: string;
    categoryName: string;
  };
}

interface BlogCategory {
  _id: string;
  categoryName: string;
}

const BlogAdminPage = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newTag, setNewTag] = useState('');
  const router = useRouter();

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewTag(e.target.value);
  };

  const addTag = () => {
    if (newTag.trim() && editingBlog && !editingBlog.tags.includes(newTag.trim())) {
      setEditingBlog({
        ...editingBlog,
        tags: [...editingBlog.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (editingBlog) {
      setEditingBlog({
        ...editingBlog,
        tags: editingBlog.tags.filter(tag => tag !== tagToRemove)
      });
    }
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_baseURL + "/api/newBlog",
  });

  // Fetch all blogs and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch blogs
        const blogsResponse = await api.get('/blogs');
        setBlogs(blogsResponse.data.data || []);

        // Fetch categories
        const categoriesResponse = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/blog-categories/categories`);
        setCategories(categoriesResponse.data || []);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Handle delete blog
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        setIsLoading(true);
        setError(null);
        await api.delete(`/delete/${id}`);
        // Refresh the list
        const response = await api.get('/blogs');
        setBlogs(response.data.data || []);
      } catch (err) {
        console.error('Error deleting blog:', err);
        setError('Failed to delete blog. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Open edit modal with blog data
  const openEditModal = (blog: Blog) => {
    setEditingBlog(blog);
    setIsEditModalOpen(true);
  };

  // Close edit modal
  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingBlog(null);
  };

  // Handle form submission for editing
const handleEditSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!editingBlog) return;

  try {
    setIsLoading(true);
    setError(null);

    const formData = new FormData();

    // 1. Append all regular fields first
    formData.append('category', editingBlog.category._id);
    formData.append('blogTitle', editingBlog.blogTitle);
    formData.append('urlEndpoint', editingBlog.urlEndpoint);
    formData.append('orderNumber', editingBlog.orderNumber);
    formData.append('categoryOrderNumber', editingBlog.categoryOrderNumber);
    formData.append('visiblity', String(editingBlog.visiblity));
    formData.append('author', editingBlog.author);
    formData.append('metaData', editingBlog.metaData);
    
    // 2. Fix for tags - ensure we're sending a proper array
    // First ensure tags is always an array
    const tagsArray = Array.isArray(editingBlog.tags) ? 
      editingBlog.tags : 
      (typeof editingBlog.tags === 'string' ? JSON.parse(editingBlog.tags) : []);
    
    // Then stringify only if needed (your backend might expect the array directly)
    formData.append('tags', JSON.stringify(tagsArray));

    // Rest of your existing code...
    const blogItemsWithImageStatus = editingBlog.blogItems.map((item, index) => {
      const fileInput = fileInputRefs.current[`image-${index}`];
      const hasNewImage = Boolean(fileInput?.files?.[0]);

      return {
        ...item,
        _hasNewImage: hasNewImage,
        image: {
          url: item.image?.url || '',
          height: item.image?.height || '',
          altTag: item.image?.altTag || ''
        }
      };
    });
    formData.append('blogItems', JSON.stringify(blogItemsWithImageStatus));

    // Append ALL images to the 'blogImages' field (in order)
    editingBlog.blogItems.forEach((_, index) => {
      const fileInput = fileInputRefs.current[`image-${index}`];
      if (fileInput?.files?.[0]) {
        formData.append('blogImages', fileInput.files[0]);
      }
    });

    await api.put(`/update/${editingBlog._id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Refresh data
    const response = await api.get('/blogs');
    setBlogs(response.data.data || []);
    closeEditModal();
  } catch (err) {
    console.error('Error updating blog:', err);
    setError('Failed to update blog. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

  // Handle input changes for edit form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!editingBlog) return;

    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setEditingBlog({
      ...editingBlog,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Handle blog item changes
  const handleBlogItemChange = (index: number, field: string, value: string) => {
    if (!editingBlog) return;

    const updatedBlogItems = [...editingBlog.blogItems];
    updatedBlogItems[index] = {
      ...updatedBlogItems[index],
      [field]: value
    };

    setEditingBlog({
      ...editingBlog,
      blogItems: updatedBlogItems
    });
  };

  // Handle image field changes
  const handleImageChange = (index: number, field: string, value: string) => {
    if (!editingBlog) return;

    const updatedBlogItems = [...editingBlog.blogItems];
    updatedBlogItems[index] = {
      ...updatedBlogItems[index],
      image: {
        ...(updatedBlogItems[index].image || { url: '', height: '', altTag: '' }),
        [field]: value
      }
    };

    setEditingBlog({
      ...editingBlog,
      blogItems: updatedBlogItems
    });
  };

  // Add new blog item
  const addBlogItem = () => {
    if (!editingBlog) return;

    setEditingBlog({
      ...editingBlog,
      blogItems: [
        ...editingBlog.blogItems,
        { heading: '', image: { url: '', height: '', altTag: '' } }
      ]
    });
  };

  // Remove blog item
  const removeBlogItem = (index: number) => {
    if (!editingBlog || editingBlog.blogItems.length <= 1) return;

    const updatedBlogItems = [...editingBlog.blogItems];
    updatedBlogItems.splice(index, 1);

    setEditingBlog({
      ...editingBlog,
      blogItems: updatedBlogItems
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-8">Blog Admin Dashboard</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Blogs Table */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">All Blogs</h2>
          <button
            onClick={() => router.push('/admin/addNewBlog')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
            disabled={isLoading}
          >
            Create New Blog
          </button>
        </div>

        {isLoading && blogs.length === 0 ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : blogs.length === 0 ? (
          <p>No blogs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Blog Title
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Order Number
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category Order
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    URL Endpoint
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {blogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b border-gray-200">
                      {blog.blogTitle}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {blog.orderNumber}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {blog.categoryOrderNumber}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {blog.urlEndpoint}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      {blog.category?.categoryName || 'N/A'}
                    </td>
                    <td className="py-2 px-4 border-b border-gray-200">
                      <button
                        onClick={() => openEditModal(blog)}
                        className="text-blue-600 hover:text-blue-800 mr-2 disabled:opacity-50"
                        disabled={isLoading}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(blog._id)}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                        disabled={isLoading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && editingBlog && (
        <div className="fixed inset-0   flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Edit Blog</h2>
                <button
                  onClick={closeEditModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleEditSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="blogTitle">
                      Blog Title
                    </label>
                    <input
                      id="blogTitle"
                      name="blogTitle"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.blogTitle}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="metaData">
                      Meta Data
                    </label>
                    <input
                      id="metaData"
                      name="metaData"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.metaData}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="urlEndpoint">
                      URL Endpoint
                    </label>
                    <input
                      id="urlEndpoint"
                      name="urlEndpoint"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.urlEndpoint}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="orderNumber">
                      Order Number
                    </label>
                    <input
                      id="orderNumber"
                      name="orderNumber"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.orderNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="categoryOrderNumber">
                      Category Order Number
                    </label>
                    <input
                      id="categoryOrderNumber"
                      name="categoryOrderNumber"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.categoryOrderNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="category">
                      Category
                    </label>
                    {/* Category Select */}
                    <select
                      id="category"
                      name="category"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.category._id}
                      onChange={(e) => {
                        const selectedCategory = categories.find(c => c._id === e.target.value);
                        if (selectedCategory) {
                          setEditingBlog({
                            ...editingBlog,
                            category: selectedCategory
                          });
                        }
                      }}
                      required
                    >
                      {categories.map(category => (
                        <option key={category._id} value={category._id}>
                          {category.categoryName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2" htmlFor="author">
                      Author
                    </label>
                    <input
                      id="author"
                      name="author"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={editingBlog.author}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      id="visiblity"
                      name="visiblity"
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      checked={editingBlog.visiblity}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="visiblity" className="ml-2 block text-gray-700">
                      Visible
                    </label>
                  </div>
                </div>


                {/* Tags Input */}
                <div className="col-span-full mb-4">
                  <label className="block text-gray-700 font-medium mb-2" htmlFor="tags">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {editingBlog.tags?.map((tag, index) => (
                      <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-2 text-blue-600 hover:text-blue-900"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="tags"
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                      value={newTag}
                      onChange={handleTagInputChange}
                      onKeyDown={handleTagKeyDown}
                      placeholder="Add tags and press Enter"
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
                    >
                      Add
                    </button>
                  </div>
                </div>
                {/* Blog Items */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-medium">Blog Items</h3>
                    <button
                      type="button"
                      onClick={addBlogItem}
                      className="bg-green-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Add Item
                    </button>
                  </div>

                  {editingBlog.blogItems.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">Item {index + 1}</h4>
                        <button
                          type="button"
                          onClick={() => removeBlogItem(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-gray-700 mb-2">Heading</label>
                          <input
                            type="text"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            value={item.heading}
                            onChange={(e) => handleBlogItemChange(index, 'heading', e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded">
                        <h5 className="font-medium mb-2">Image</h5>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-gray-700 mb-2">Upload New Image</label>
                            <input
                              type="file"
                              ref={el => { fileInputRefs.current[`image-${index}`] = el; }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const previewUrl = URL.createObjectURL(file);
                                  handleImageChange(index, 'url', previewUrl);

                                  // Clear the URL field if file is removed
                                  if (!file && editingBlog?.blogItems[index].image?.url) {
                                    handleImageChange(index, 'url', '');
                                  }
                                }
                              }}
                            />
                            <p className="mt-1 text-sm text-gray-500">
                              Supports JPG, PNG, WEBP (Max 5MB)
                            </p>
                          </div>
                          <div>
                            <label className="block text-gray-700 mb-2">Image URL</label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                              value={item.image?.url || ''}
                              onChange={(e) => handleImageChange(index, 'url', e.target.value)}
                              placeholder="Will update after upload"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 mb-2">Height (px)</label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                              value={item.image?.height || ''}
                              onChange={(e) => handleImageChange(index, 'height', e.target.value)}
                              placeholder="e.g., 400"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 mb-2">Alt Text</label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                              value={item.image?.altTag || ''}
                              onChange={(e) => handleImageChange(index, 'altTag', e.target.value)}
                              placeholder="Image description"
                            />
                          </div>
                        </div>

                        {(item.image?.url) && (
                          <div className="mt-4">
                            <p className="text-sm font-medium text-gray-700 mb-1">Image Preview</p>
                            <div className="flex items-center gap-4">
                              <div className="border rounded-md p-2 bg-white">
                                <img
                                  src={item.image.url}
                                  alt={item.image.altTag || 'Blog image preview'}
                                  className="h-24 object-contain mx-auto"
                                  onLoad={() => {
                                    // Clean up object URL if this was a preview
                                    if (item.image?.url.startsWith('blob:')) {
                                      URL.revokeObjectURL(item.image.url);
                                    }
                                  }}
                                />
                              </div>
                              <div className="text-sm text-gray-600">
                                {item.image.url.startsWith('blob:') ? (
                                  <p>New image selected (not uploaded yet)</p>
                                ) : (
                                  <>
                                    <p>Current image:</p>
                                    <a
                                      href={item.image.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline"
                                    >
                                      View full image
                                    </a>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogAdminPage;