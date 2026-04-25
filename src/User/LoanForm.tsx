import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const loanSchema = z.object({
  amount: z.coerce.number().min(1000, "Minimum amount should be ₹1000"),
  purpose: z.string().min(1, "Please select loan purpose"),
  hasLoan: z.string().min(1, "Please select an option"),
});

type FormErrors = {
  amount?: string;
  purpose?: string;
  hasLoan?: string;
};

const LoanForm = () => {
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [hasLoan, setHasLoan] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const formatAmount = (value: string) => {
    if (!value) return "";
    return new Intl.NumberFormat("en-IN").format(Number(value));
  };

  const parseAmount = (value: string) => value.replace(/,/g, "");

  const validate = () => {
    const result = loanSchema.safeParse({
      amount: parseAmount(amount),
      purpose,
      hasLoan,
    });

    if (!result.success) {
      const fieldErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        fieldErrors[err.path[0] as keyof FormErrors] = err.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!validate()) return;

    setLoading(true);

    const applicationId = sessionStorage.getItem("applicationId");
    const data = {
      id: applicationId,
      amount: Number(parseAmount(amount)),
      purpose,
      hasLoan,
    };

    try {
      const res = await fetch("http://localhost:5000/api/application/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Request failed");
      }

      navigate("/user/basic-details");
    } catch (err: any) {
      alert(err.message || "Server not reachable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex flex-1 justify-center items-center px-4 py-20">
        <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-3xl font-semibold text-center text-[#7e47e2] mb-6">
            Loan Details
          </h2>

          <div className="mb-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              How much money you want to borrow?
            </label>
            <div className={`flex items-center border rounded-lg h-11 transition-all ${errors.amount ? 'border-red-500' : 'border-gray-200 focus-within:border-[#8048e2]'}`}>
              <span className="px-3 text-gray-400 border-r">₹</span>
              <input
                type="tel"
                inputMode="numeric"
                value={amount}
                onChange={(e) => {
                  const raw = parseAmount(e.target.value);
                  if (!/^\d*$/.test(raw)) return;
                  setAmount(formatAmount(raw));
                }}
                placeholder="Enter amount"
                className="w-full px-3 outline-none"
              />
            </div>
            {errors.amount && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.amount}</p>}
          </div>

          <div className="mb-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Purpose of Loan?
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className={`w-full p-3 border rounded-lg outline-none transition-all ${errors.purpose ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
            >
              <option value="">Select Purpose</option>
              <option value="marriage">Marriage</option>
              <option value="education">Education</option>
              <option value="business">Business</option>
              <option value="medical">Medical</option>
            </select>
            {errors.purpose && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.purpose}</p>}
          </div>

          <div className="mb-6">
            <label className="block mb-3 text-sm font-medium text-gray-700">
              Do you have any running loan?
            </label>
            <div className="flex gap-10 ml-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="loan"
                  value="yes"
                  checked={hasLoan === "yes"}
                  onChange={(e) => setHasLoan(e.target.value)}
                  className="accent-[#8048e2] w-4 h-4"
                />
                <span className="text-sm text-gray-700">Yes</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="loan"
                  value="no"
                  checked={hasLoan === "no"}
                  onChange={(e) => setHasLoan(e.target.value)}
                  className="accent-[#8048e2] w-4 h-4"
                />
                <span className="text-sm text-gray-700">No</span>
              </label>
            </div>
            {errors.hasLoan && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.hasLoan}</p>}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#8048e2] to-[#bd56e4] text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default LoanForm;