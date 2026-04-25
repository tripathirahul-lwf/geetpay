import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const basicDetailsSchema = z.object({
  pincode: z.string().length(6, "Pin code must be 6 digits"),
  city: z.string().min(1, "City is required"),
  income: z.coerce.number().min(5000, "Minimum income should be ₹5000"),
  incomeType: z.string().min(1, "Select income type"),
  employmentType: z.string().min(1, "Employment type is required"),
});

type FormErrors = {
  [key in keyof z.infer<typeof basicDetailsSchema>]?: string;
};

const BasicDetailsForm = () => {
  const navigate = useNavigate();

  const [employmentType, setEmploymentType] = useState("salaried");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [income, setIncome] = useState("");
  const [incomeType, setIncomeType] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleNumberOnly = (value: string) => {
    return value.replace(/\D/g, "");
  };

  const validate = () => {
    const result = basicDetailsSchema.safeParse({
      pincode,
      city,
      income,
      incomeType,
      employmentType,
    });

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
          body: JSON.stringify({ 
            id, 
            pincode, 
            city, 
            incomeType, 
            income: Number(income),
            employmentType 
          }),
        });

        if (res.ok) {
          navigate("/user/pan-verification");
        } else {
          alert("Failed to save details");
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
        <form
          onSubmit={handleSubmit}
          className="max-w-[580px] w-full rounded-xl p-8 bg-white shadow-lg border border-gray-100"
        >
          <h2 className="text-center text-[#8048e2] mb-1 text-2xl font-semibold">
            Basic Details
          </h2>

          <div className="text-center text-sm text-gray-500 mb-6">
            Your data is completely secure with us
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">
                Pin Code *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(handleNumberOnly(e.target.value))}
                placeholder="Enter your pin code"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.pincode ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.pincode && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.pincode}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">
                City *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter your city"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.city ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.city && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.city}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Employment Type *
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setEmploymentType("salaried")}
                  className={`flex-1 p-2.5 border rounded-md text-sm transition-all ${
                    employmentType === "salaried"
                      ? "bg-gradient-to-r from-[#8048e2] to-[#bd56e4] text-white border-none shadow-md"
                      : "bg-white border-gray-200 text-gray-700 hover:border-[#8048e2]"
                  }`}
                >
                  Salaried
                </button>

                <button
                  type="button"
                  onClick={() => setEmploymentType("self")}
                  className={`flex-1 p-2.5 border rounded-md text-sm transition-all ${
                    employmentType === "self"
                      ? "bg-gradient-to-r from-[#8048e2] to-[#bd56e4] text-white border-none shadow-md"
                      : "bg-white border-gray-200 text-gray-700 hover:border-[#8048e2]"
                  }`}
                >
                  Self-Employed
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">
                Monthly Income *
              </label>
              <div className={`flex items-center border rounded-md h-11 transition-all ${errors.income ? 'border-red-500' : 'border-gray-200 focus-within:border-[#8048e2]'}`}>
                <span className="px-3 text-gray-400 border-r text-sm">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={income}
                  onChange={(e) => setIncome(handleNumberOnly(e.target.value))}
                  placeholder="Enter your monthly income"
                  className="w-full px-3 outline-none text-sm"
                />
              </div>
              {errors.income && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.income}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Income Received In *
              </label>
              <div className="flex gap-2">
                {["Account", "Cash", "Cheque"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setIncomeType(type)}
                    className={`flex-1 p-2 border rounded-md text-sm transition-all ${
                      incomeType === type
                        ? "bg-gradient-to-r from-[#8048e2] to-[#bd56e4] text-white border-none shadow-md"
                        : "bg-white border-gray-200 text-gray-700 hover:border-[#8048e2]"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              {errors.incomeType && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.incomeType}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-8 p-3 text-white rounded-md text-lg font-medium bg-gradient-to-r from-[#8048e2] to-[#bd56e4] shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default BasicDetailsForm;