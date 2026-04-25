import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const companySchema = z.object({
  company: z.string().min(1, "Company name is required"),
  designation: z.string().min(1, "Designation is required"),
  email: z.string().email("Invalid email format"),
  salaryDate: z.string().min(1, "Salary date is required"),
  address: z.string().min(1, "Address is required"),
  education: z.string().min(1, "Select education"),
  experience: z.coerce.number().min(0, "Invalid experience").max(50, "Experience cannot exceed 50 years"),
});

type FormErrors = {
  [key in keyof z.infer<typeof companySchema>]?: string;
};

const CompanyDetails = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company: "",
    designation: "",
    email: "",
    salaryDate: "",
    address: "",
    education: "",
    experience: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const result = companySchema.safeParse(form);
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
          navigate("/user/bank-details");
        } else {
          alert("Failed to save company details");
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
          <h1 className="text-center text-2xl font-bold text-[#8048e2] mb-1">Company Details</h1>
          <p className="text-center text-sm text-gray-500 mb-6">Your data is completely secure with us</p>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Company Name</label>
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Enter company name"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.company ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.company && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.company}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Designation</label>
              <input
                name="designation"
                value={form.designation}
                onChange={handleChange}
                placeholder="Enter designation"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.designation ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.designation && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.designation}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Office Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="office.email@company.com"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.email ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.email && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.email}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Salary Date</label>
              <input
                name="salaryDate"
                type="date"
                value={form.salaryDate}
                onChange={handleChange}
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.salaryDate ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.salaryDate && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.salaryDate}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">Office Address</label>
              <textarea
                name="address"
                rows={2}
                value={form.address}
                onChange={handleChange}
                placeholder="Full office address"
                className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.address ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.address && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Education</label>
                <select
                  name="education"
                  value={form.education}
                  onChange={handleChange}
                  className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.education ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
                >
                  <option value="">Select</option>
                  <option>10th</option>
                  <option>12th</option>
                  <option>Graduate</option>
                  <option>Post Graduate</option>
                </select>
                {errors.education && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.education}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Experience (Years)</label>
                <input
                  name="experience"
                  type="number"
                  value={form.experience}
                  onChange={handleChange}
                  placeholder="0"
                  className={`w-full p-2.5 border rounded-md outline-none transition-all ${errors.experience ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
                />
                {errors.experience && <p className="text-red-500 text-[11px] mt-1 ml-1">{errors.experience}</p>}
              </div>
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

export default CompanyDetails;