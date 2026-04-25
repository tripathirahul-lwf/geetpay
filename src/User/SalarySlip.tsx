import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";

const SalarySlip = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(e.target.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const id = sessionStorage.getItem("applicationId");
    if (!id) {
      alert("Application ID not found");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("id", id);
    
    if (files) {
      for (let i = 0; i < files.length; i++) {
        formData.append("files", files[i]);
      }
    }

    try {
      const res = await fetch("http://localhost:5000/api/application/upload-docs", {
        method: "POST",
        body: formData, // No headers needed, browser sets boundary
      });

      if (res.ok) {
        navigate("/user/loan-status");
      } else {
        alert("Failed to upload documents");
      }
    } catch (err) {
      alert("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <div className="flex-1 flex justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-gray-100 mt-10">
          <h2 className="text-2xl font-bold text-center text-[#8048e2] mb-1">Salary Slip</h2>
          <p className="text-sm text-center text-gray-500 mb-6">Upload Required Documents</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-[#8048e2]/5 p-4 rounded-lg border border-dashed border-[#8048e2]">
              <label className="text-sm font-semibold text-gray-700 block mb-2">Upload Salary Slips (Last 3 Months)</label>
              <input 
                type="file" 
                multiple 
                onChange={handleFileChange}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#8048e2] file:text-white hover:file:bg-[#bd56e4]" 
              />
              <p className="text-[10px] text-gray-400 mt-2">You can select multiple files at once.</p>
            </div>

            <div className="bg-[#8048e2]/5 p-4 rounded-lg border border-dashed border-[#8048e2]">
              <label className="text-sm font-semibold text-gray-700 block mb-2">Upload Company ID Card</label>
              <input 
                type="file" 
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#8048e2] file:text-white hover:file:bg-[#bd56e4]" 
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 text-white font-semibold rounded-md bg-gradient-to-r from-[#8048e2] to-[#bd56e4] shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? "Uploading..." : "Submit Application"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SalarySlip;