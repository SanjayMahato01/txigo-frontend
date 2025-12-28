"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

interface BlogCategoryForm {
  categoryName: string;
  pinNumber: string;
  metaData: string;
}

export default function AddNewBlogCategory() {
  const [formData, setFormData] = useState<BlogCategoryForm>({
    categoryName: "",
    pinNumber: "",
    metaData: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_baseURL}/api/blog-categories/categories`, formData);
      toast.success("Category created successfully!");
      setFormData({ categoryName: "", pinNumber: "", metaData: "" });
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-md border">
     
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Add New Blog Category
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="categoryName"
            className="block font-medium text-gray-700 mb-1"
          >
            Category Name*
          </label>
          <input
            type="text"
            id="categoryName"
            name="categoryName"
            value={formData.categoryName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="pinNumber"
            className="block font-medium text-gray-700 mb-1"
          >
            Pin Number* (must be unique)
          </label>
          <input
            type="text"
            id="pinNumber"
            name="pinNumber"
            value={formData.pinNumber}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="metaData"
            className="block font-medium text-gray-700 mb-1"
          >
            Meta Data*
          </label>
          <textarea
            id="metaData"
            name="metaData"
            value={formData.metaData}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white font-semibold px-6 py-2 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Submitting..." : "Add Category"}
        </button>
      </form>
    </div>
  );
}
