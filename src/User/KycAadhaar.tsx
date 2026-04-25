import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const aadhaarSchema = z.object({
  aadhaar: z.string().length(12, "Aadhaar number must be exactly 12 digits"),
});

const KycAadhaar = () => {
  const navigate = useNavigate();
  const [aadhaar, setAadhaar] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formatAadhaar = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 12);
    const parts = cleaned.match(/.{1,4}/g);
    return parts ? parts.join(" ") : "";
  };

  const handleChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 12);
    setAadhaar(cleaned);
    setError("");
  };

  const handleSubmit = async () => {
    if (loading) return;
    
    const result = aadhaarSchema.safeParse({ aadhaar });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    const id = sessionStorage.getItem("applicationId");
    try {
      const res = await fetch("http://localhost:5000/api/application/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, aadhaarNumber: aadhaar }),
      });

      if (res.ok) {
        navigate("/user/company-details");
      } else {
        setError("Failed to save Aadhaar details");
      }
    } catch (err) {
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center mt-10 border border-gray-100">
          <h2 className="text-2xl font-semibold text-[#8048e2]">Complete Your KYC</h2>
          <p className="text-sm text-gray-500 mt-1 mb-6">Your data is completely secure with us</p>

          <div className="bg-gray-50 p-4 rounded-xl mb-6">
            <img
              src="https://upload.wikimedia.org/wikipedia/en/thumb/c/cf/Aadhaar_Logo.svg/1200px-Aadhaar_Logo.svg.png"
              alt="Aadhaar Logo"
              className="h-16 mx-auto mb-2 opacity-80"
            />
            <p className="text-xs text-gray-400">Example Aadhaar Number: 1234 5678 9012</p>
          </div>

          <div className="text-left">
            <label className="text-sm font-semibold text-gray-700">Enter Aadhaar Number</label>
            <input
              type="text"
              value={formatAadhaar(aadhaar)}
              onChange={(e) => handleChange(e.target.value)}
              maxLength={14}
              placeholder="1234 5678 9012"
              className={`w-full mt-2 p-3 border rounded-lg outline-none transition-all text-center text-lg tracking-widest ${error ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
            />
            {error && <p className="text-red-500 text-[11px] mt-1 text-center">{error}</p>}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-8 py-3 text-white rounded-lg font-medium bg-gradient-to-r from-[#8048e2] to-[#bd56e4] shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Continue"}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default KycAadhaar;