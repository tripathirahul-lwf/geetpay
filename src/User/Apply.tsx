import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Zod Schema
const applySchema = z.object({
  employment: z.string().min(1, "Employment status is required"),
  salary: z.coerce.number().min(5000, "Enter valid salary (min Rs 5000)"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter valid 10-digit phone number"),
  email: z.string().email("Enter a valid email address"),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Enter valid PAN (ABCDE1234F)"),
  agree: z.literal(true, {
    errorMap: () => ({ message: "Please accept Terms & Privacy Policy" }),
  }),
});

type FormErrors = {
  [key in keyof z.infer<typeof applySchema>]?: string;
};

const Apply = () => {
  const navigate = useNavigate();

  const [employment, setEmployment] = useState("salaried");
  const [salary, setSalary] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    let formatted = "";
    for (let i = 0; i < value.length && i < 10; i++) {
      const char = value[i];
      if (i < 5 && /[A-Z]/.test(char)) formatted += char;
      else if (i >= 5 && i < 9 && /[0-9]/.test(char)) formatted += char;
      else if (i === 9 && /[A-Z]/.test(char)) formatted += char;
    }
    setPan(formatted);
  };

  const validateForm = () => {
    const result = applySchema.safeParse({
      employment,
      salary,
      phone,
      email,
      pan,
      agree,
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

  const readJsonResponse = async (res: Response) => {
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return { message: "Server returned an invalid response" };
    }
  };

  const handleSubmit = async () => {
    if (loading) return;
    setApiError("");

    if (!validateForm()) return;

    setLoading(true);

    const data = {
      employment,
      salary: Number(salary),
      phone,
      pan: pan.toUpperCase(),
      termsAccepted: agree,
    };

    try {
      // 1. Send OTP
      const otpRes = await fetch("http://localhost:5000/api/otp/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const otpResult = await readJsonResponse(otpRes);
      if (!otpRes.ok) {
        setApiError(otpResult.message || "Failed to send OTP");
        setLoading(false);
        return;
      }

      // 2. Save Application
      const appRes = await fetch("http://localhost:5000/api/application/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const appResult = await readJsonResponse(appRes);
      if (!appRes.ok) {
        setApiError(appResult.message || "Application failed");
        setLoading(false);
        return;
      }

      sessionStorage.setItem("applicationId", appResult.data.id);
      sessionStorage.setItem("applyPhone", phone);
      sessionStorage.setItem("applyEmail", email);
      navigate("/user/otp");
    } catch (fetchError) {
      setApiError("Server not reachable");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex flex-1 md:mt-20 items-center justify-center px-4 py-20">
        <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#8048e2]/10">
            <Lock className="h-6 w-6 text-[#8048e2]" />
          </div>

          <h2 className="mt-4 text-center text-xl font-semibold text-gray-900">
            Payday Loan Application
          </h2>

          <p className="mb-6 text-center text-sm text-gray-500">
            Complete your application in just a few steps
          </p>

          {apiError && <p className="mb-4 text-center text-sm text-red-500 font-medium">{apiError}</p>}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-gray-700">
                Employment Status *
              </label>

              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEmployment("salaried")}
                  className={`flex-1 rounded-lg border py-2 text-sm transition-all ${
                    employment === "salaried"
                      ? "border-none bg-[#8048e2] text-white shadow-md"
                      : "border-gray-200 bg-white hover:border-[#8048e2]"
                  }`}
                >
                  Salaried
                </button>

                <button
                  type="button"
                  onClick={() => setEmployment("self")}
                  className={`flex-1 rounded-lg border py-2 text-sm transition-all ${
                    employment === "self"
                      ? "border-none bg-[#8048e2] text-white shadow-md"
                      : "border-gray-200 bg-white hover:border-[#8048e2]"
                  }`}
                >
                  Self Employed
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Monthly Salary *
              </label>

              <div className={`mt-1 flex h-11 items-center rounded-lg border ${errors.salary ? 'border-red-500' : 'border-gray-200 focus-within:border-[#8048e2]'}`}>
                <span className="border-r px-3 text-gray-400">Rs</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter amount"
                  className="w-full px-3 outline-none"
                />
              </div>
              {errors.salary && <p className="text-[11px] text-red-500 mt-1 ml-1">{errors.salary}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Phone *</label>

              <div className={`mt-1 flex h-11 items-center rounded-lg border ${errors.phone ? 'border-red-500' : 'border-gray-200 focus-within:border-[#8048e2]'}`}>
                <span className="border-r px-2 text-gray-400">+91</span>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="Enter number"
                  className="w-full px-2 outline-none"
                />
              </div>
              {errors.phone && <p className="text-[11px] text-red-500 mt-1 ml-1">{errors.phone}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-gray-700">Email *</label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className={`mt-1 h-11 w-full rounded-lg border px-3 outline-none ${errors.email ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.email && <p className="text-[11px] text-red-500 mt-1 ml-1">{errors.email}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-gray-700">PAN Card *</label>

              <input
                type="text"
                value={pan}
                onChange={handlePanChange}
                placeholder="ABCDE1234F"
                className={`mt-1 h-11 w-full rounded-lg border px-3 outline-none ${errors.pan ? 'border-red-500' : 'border-gray-200 focus:border-[#8048e2]'}`}
              />
              {errors.pan && <p className="text-[11px] text-red-500 mt-1 ml-1">{errors.pan}</p>}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-1">
            <div className="flex items-start gap-2 text-sm text-gray-500">
              <input
                type="checkbox"
                checked={agree}
                onChange={() => setAgree(!agree)}
                className="mt-1 accent-[#8048e2] h-4 w-4"
              />
              <p>
                I accept the <span className="text-[#8048e2] cursor-pointer hover:underline">Terms</span> and{" "}
                <span className="text-[#8048e2] cursor-pointer hover:underline">Privacy Policy</span>
              </p>
            </div>
            {errors.agree && <p className="text-[11px] text-red-500 mt-1 ml-6">{errors.agree}</p>}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#8048e2] to-[#bd56e4] py-3 text-sm font-medium text-white shadow-lg hover:shadow-xl transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Send OTP"}
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Apply;
