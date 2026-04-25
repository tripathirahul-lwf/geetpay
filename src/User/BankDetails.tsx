import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const bankSchema = z.object({
  bankName: z.string().min(1, "Bank name is required").regex(/^[A-Za-z\s]+$/, "Only alphabets allowed"),
  holderName: z.string().min(1, "Holder name is required").regex(/^[A-Za-z\s]+$/, "Only alphabets allowed"),
  accountNumber: z.string().regex(/^\d{9,18}$/, "Enter 9–18 digit valid account number"),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC format"),
});

type FormErrors = {
  [key in keyof z.infer<typeof bankSchema>]?: string;
};

const BankDetails = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    bankName: "",
    holderName: "",
    accountNumber: "",
    ifsc: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    if (name === "accountNumber") value = value.replace(/\D/g, "");
    if (name === "ifsc") value = value.toUpperCase();
    setForm({ ...form, [name]: value });
  };

  const validate = () => {
    const result = bankSchema.safeParse(form);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (validate()) {
      setLoading(true);
      const id = sessionStorage.getItem("applicationId");
      try {
        const res = await fetch("http://localhost:5000/api/application/update", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, ...form }),
        });

        if (res.ok) {
          navigate("/user/salary-slip");
        } else {
          alert("Failed to save bank details");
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
      <div className="flex-1 flex justify-center px-4 mt-24 mb-10">
        <form onSubmit={handleSubmit} className="max-w-[520px] w-full bg-white p-8 rounded-xl shadow-lg border border-gray-100">
          <h1 className="text-center text-2xl font-bold text-[#8048e2] mb-1">Bank Details</h1>
          <p className="text-center text-sm text-gray-500 mb-6">Your data is completely secure with us</p>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Bank Name</label>
              <input
                name="bankName"
                value={form.bankName}
                onChange={handleChange}
                placeholder="Enter bank name"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.bankName ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.bankName && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.bankName}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Account Holder Name</label>
              <input
                name="holderName"
                value={form.holderName}
                onChange={handleChange}
                placeholder="Enter holder name"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.holderName ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.holderName && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.holderName}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Account Number</label>
              <input
                name="accountNumber"
                value={form.accountNumber}
                onChange={handleChange}
                maxLength={18}
                placeholder="Enter account number"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.accountNumber ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.accountNumber && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.accountNumber}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">IFSC Code</label>
              <input
                name="ifsc"
                value={form.ifsc}
                onChange={handleChange}
                maxLength={11}
                placeholder="e.g. SBIN0001234"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.ifsc ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.ifsc && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.ifsc}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-3 mt-8 font-semibold rounded-md bg-gradient-to-r from-[#8048e2] to-[#bd56e4] shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Saving..." : "Submit"}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default BankDetails;