"use client"

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface BlogCategory {
  _id: string;
  categoryName: string;
  pinNumber: string;
  metaData: string;
}

interface BlogItem {
  heading: string;
  image?: {
    url: string;
    height: string;
    altTag: string;
  };
}

export default function AddNewBlog() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [newTag, setNewTag] = useState('');
  const [formData, setFormData] = useState({
    urlEndpoint: '',
    orderNumber: '',
    categoryOrderNumber: '',
    visiblity: true,
    blogTitle: "",
    author: '',
    metaData: '',
    category: '',
    tags: [] as string[],
    createXmlPage: false,
    blogItems: [
      {
        heading: '',
        image: {
          url: '',
          height: '',
          altTag: ''
        }
      }
    ] as BlogItem[]
  });

  // For tracking which blog item each file belongs to
  const [itemFiles, setItemFiles] = useState<{ [key: number]: File }>({});
  const [itemPreviewUrls, setItemPreviewUrls] = useState<{ [key: number]: string }>({});

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsCategoriesLoading(true);
        const response = await axios.get(`${process.env.NEXT_PUBLIC_baseURL}/api/blog-categories/categories`);

        setCategories(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        toast.error('Failed to load categories');
        console.error('Error fetching categories:', error);
      } finally {
        setIsCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // for tags
  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewTag(e.target.value);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleBlogItemChange = (index: number, field: string, value: string) => {
    const updatedBlogItems = [...formData.blogItems];
    updatedBlogItems[index] = {
      ...updatedBlogItems[index],
      [field]: value
    };

    setFormData({
      ...formData,
      blogItems: updatedBlogItems
    });
  };

  const handleImageFieldChange = (index: number, field: string, value: string) => {
    const updatedBlogItems = [...formData.blogItems];
    updatedBlogItems[index] = {
      ...updatedBlogItems[index],
      image: {
        ...(updatedBlogItems[index].image || { url: '', height: '', altTag: '' }),
        [field]: value
      }
    };

    setFormData({
      ...formData,
      blogItems: updatedBlogItems
    });
  };

  const handleItemFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Update the files state
      setItemFiles(prev => ({
        ...prev,
        [index]: file
      }));

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setItemPreviewUrls(prev => ({
        ...prev,
        [index]: previewUrl
      }));

      // Update the image URL in form data
      handleImageFieldChange(index, 'url', `/uploads/blog-images/image-${index}-${Date.now()}`);
    }
  };

  const addBlogItem = () => {
    setFormData({
      ...formData,
      blogItems: [
        ...formData.blogItems,
        { heading: '', image: { url: '', height: '', altTag: '' } }
      ]
    });
  };

  const removeBlogItem = (index: number) => {
    const updatedBlogItems = [...formData.blogItems];
    updatedBlogItems.splice(index, 1);

    // Remove associated file and preview
    const newItemFiles = { ...itemFiles };
    delete newItemFiles[index];
    setItemFiles(newItemFiles);

    const newItemPreviews = { ...itemPreviewUrls };
    delete newItemPreviews[index];
    setItemPreviewUrls(newItemPreviews);

    setFormData({
      ...formData,
      blogItems: updatedBlogItems
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate category selection
    const selectedCategory = categories.find(cat => cat._id === formData.category);
    if (!selectedCategory) {
      toast.error('Please select a valid category');
      return;
    }

    setIsLoading(true);

    try {
      const formDataToSend = new FormData();

      // Append all form fields
      formDataToSend.append('category', formData.category);
      formDataToSend.append('blogTitle', formData.blogTitle);
      formDataToSend.append('urlEndpoint', formData.urlEndpoint);
      formDataToSend.append('orderNumber', formData.orderNumber);
      formDataToSend.append('categoryOrderNumber', formData.categoryOrderNumber);
      formDataToSend.append('visiblity', String(formData.visiblity));
      formDataToSend.append('author', formData.author);
      formDataToSend.append('metaData', formData.metaData);
      formDataToSend.append('createXmlPage', String(formData.createXmlPage));

      // Append tags as JSON string
      formDataToSend.append('tags', JSON.stringify(formData.tags));

      // Append blog items as JSON string
      formDataToSend.append('blogItems', JSON.stringify(formData.blogItems));

      // Append image files with proper keys
      Object.entries(itemFiles).forEach(([index, file]) => {
        formDataToSend.append('blogImages', file);
      });

      // First create the blog
      const response = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/newBlog/create`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // If createXmlPage is checked and blog was created successfully
      if (formData.createXmlPage) {
        try {
          // Call the XML page creation API
          await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/xmlpage/add`, {
            pageName: "blog",
            url: `https://www.txigo.com/blog/category/${formData.urlEndpoint}`
          });
          toast.success('XML page created successfully!');
        } catch (xmlError) {
          console.error('Error creating XML page:', xmlError);
          toast.error('Blog created but failed to create XML page');
        }
      }

      toast.success('Blog created successfully!');
      setTimeout(() => {
        router.push('/admin/blog');
      }, 1500);
    } catch (error: any) {
      console.error('Error creating blog:', error);
      toast.error(error.response?.data?.message || 'Failed to create blog');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Create New Blog</h1>
        <button
          onClick={() => router.push('/admin/blogs')}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded transition"
        >
          Back to Blogs
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="blogTitle">
                Blog Title
              </label>
              <input
                id="blogTitle"
                name="blogTitle"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.blogTitle}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="metaData">
                Meta Data
              </label>
              <input
                id="metaData"
                name="metaData"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.metaData}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="urlEndpoint">
                URL Endpoint*
              </label>
              <input
                id="urlEndpoint"
                name="urlEndpoint"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.urlEndpoint}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="orderNumber">
                Order Number*
              </label>
              <input
                id="orderNumber"
                name="orderNumber"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.orderNumber}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="categoryOrderNumber">
                Category Order Number*
              </label>
              <input
                id="categoryOrderNumber"
                name="categoryOrderNumber"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.categoryOrderNumber}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="category">
                Category*
              </label>
              {isCategoriesLoading ? (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 animate-pulse">
                  Loading categories...
                </div>
              ) : categories.length === 0 ? (
                <div className="w-full px-4 py-2 border border-red-300 rounded-md bg-red-50">
                  Failed to load categories.
                  <button
                    onClick={() => window.location.reload()}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <select
                  id="category"
                  name="category"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category._id} value={category._id}>
                      {category.categoryName} (Pin: {category.pinNumber})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2" htmlFor="author">
                Author*
              </label>
              <input
                id="author"
                name="author"
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.author}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Tags Input */}
            <div className="col-span-full">
              <label className="block text-gray-700 font-medium mb-2" htmlFor="tags">
                Tags
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag, index) => (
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
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newTag}
                  onChange={handleTagInputChange}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Add tags and press Enter or click Add"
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

            <div className="flex items-center">
              <input
                id="visiblity"
                name="visiblity"
                type="checkbox"
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.visiblity}
                onChange={handleInputChange}
              />
              <label htmlFor="visiblity" className="ml-2 block text-gray-700">
                Visible
              </label>
            </div>

            <div className="flex items-center">
              <input
                id="createXmlPage"
                name="createXmlPage"
                type="checkbox"
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.createXmlPage}
                onChange={(e) => setFormData({ ...formData, createXmlPage: e.target.checked })}
              />
              <label htmlFor="createXmlPage" className="ml-2 block text-gray-700">
                Add to Xml Page
              </label>
            </div>
          </div>

          {/* Blog Items */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Blog Content Items</h2>
              <button
                type="button"
                onClick={addBlogItem}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
              >
                Add Item
              </button>
            </div>

            {formData.blogItems.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">Item {index + 1}</h3>
                  {formData.blogItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBlogItem(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Heading*
                    </label>
                    <textarea
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y min-h-[100px]"
                      value={item.heading}
                      onChange={(e) => handleBlogItemChange(index, 'heading', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Image Details</h4>

                  {/* Image Upload */}
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Upload Image</label>
                    <input
                      type="file"
                      onChange={(e) => handleItemFileChange(index, e)}
                      className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100"
                      accept="image/*"
                    />
                    {itemPreviewUrls[index] && (
                      <div className="mt-2">
                        <img
                          src={itemPreviewUrls[index]}
                          alt={`Preview ${index}`}
                          className="w-32 h-32 object-cover rounded border border-gray-200"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 mb-2">URL</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={item.image?.url || ''}
                        onChange={(e) => handleImageFieldChange(index, 'url', e.target.value)}
                        placeholder="Will be filled automatically after upload"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2">Height</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={item.image?.height || ''}
                        onChange={(e) => handleImageFieldChange(index, 'height', e.target.value)}
                        placeholder="e.g., 400px"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2">Alt Tag</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={item.image?.altTag || ''}
                        onChange={(e) => handleImageFieldChange(index, 'altTag', e.target.value)}
                        placeholder="Image description"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => router.push('/admin/blogs')}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </span>
              ) : 'Create Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}