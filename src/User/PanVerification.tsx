import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const panSchema = z.object({
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Invalid PAN format (ABCDE1234F)"),
  name: z.string().min(3, "Enter valid full name (min 3 chars)"),
  dob: z.string().min(1, "Date of birth is required"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "Please accept terms & conditions" }),
  }),
});

type FormErrors = {
  [key in keyof z.infer<typeof panSchema>]?: string;
};

const PanVerification = () => {
  const navigate = useNavigate();
  const [pan, setPan] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handlePanChange = (value: string) => {
    let input = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    let result = "";
    for (let i = 0; i < input.length; i++) {
      const char = input[i];
      if (i < 5 && /[A-Z]/.test(char)) result += char;
      else if (i >= 5 && i < 9 && /[0-9]/.test(char)) result += char;
      else if (i === 9 && /[A-Z]/.test(char)) result += char;
    }
    setPan(result);
  };

  const validate = () => {
    const result = panSchema.safeParse({ pan, name, dob, terms });
    if (!result.success) {
      const fieldErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof FormErrors] = err.message;
        }
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (validate()) {
      setLoading(true);
      const id = sessionStorage.getItem("applicationId");
      try {
        const res = await fetch("http://localhost:5000/api/application/update", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, panName: name, dob }),
        });

        if (res.ok) {
          navigate("/user/kyc-aadhaar");
        } else {
          alert("Failed to save PAN details");
        }
      } catch (err) {
        alert("Server error");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 text-center mt-10 border border-gray-100">
          <h2 className="text-2xl font-semibold text-[#8048e2]">PAN Verification</h2>
          <p className="text-sm text-gray-500 mt-1 mb-6">Your data is completely secure with us</p>

          <div className="bg-blue-50 p-4 rounded-xl mb-6">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Income_Tax_Department_India_Logo.svg/1200px-Income_Tax_Department_India_Logo.svg.png"
              alt="PAN Logo"
              className="h-16 mx-auto mb-2 opacity-80"
            />
            <p className="text-xs text-gray-400">Example PAN: ABCDE1234F</p>
          </div>

          <div className="space-y-4 text-left">
            <div>
              <label className="text-sm font-semibold text-gray-700">PAN Number *</label>
              <input
                type="text"
                value={pan}
                onChange={(e) => handlePanChange(e.target.value)}
                maxLength={10}
                placeholder="ABCDE1234F"
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none transition-all tracking-wider font-mono ${errors.pan ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.pan && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.pan}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Name (As per PAN) *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none transition-all ${errors.name ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.name && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.name}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Date of Birth *</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className={`w-full mt-1 p-2.5 border rounded-lg outline-none transition-all ${errors.dob ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.dob && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.dob}</p>}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                className="accent-[#8048e2] h-4 w-4"
              />
              <span className="text-sm text-gray-600">I accept Terms & Conditions</span>
            </div>
            {errors.terms && <p className="text-red-500 text-[11px] ml-6">{errors.terms}</p>}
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

export default PanVerification;