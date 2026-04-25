import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const MobileOtp = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef<HTMLInputElement[]>([]);

  const email = sessionStorage.getItem("applyEmail") || "test@gmail.com";
  const phone = sessionStorage.getItem("applyPhone") || "XXXXXXXXXX";

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0 || isResending) return;

    setIsResending(true);
    try {
      const res = await fetch("http://localhost:5000/api/otp/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("OTP resent successfully");
        setTimeLeft(60);
      } else {
        toast.error(data.message || "Failed to resend OTP");
      }
    } catch (error) {
      toast.error("Server connection failed");
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async () => {
    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      toast.error("Please enter the full 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/otp/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Verification successful");
        navigate("/user/loan");
      } else {
        toast.error(data.message || "Invalid or expired OTP");
      }
    } catch (error) {
      toast.error("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#8048e2]/10 via-white to-[#bd56e4]/10 font-[Poppins]">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-24">
        <h1 className="text-2xl md:text-3xl font-semibold text-black mb-2">
          Verify OTP
        </h1>

        <p className="text-sm md:text-base text-gray-700 text-center">
          A 6-digit code has been sent to your email
        </p>

        <p className="text-[#8048e2] font-medium mt-1 mb-2">
          {email}
        </p>
        <p className="text-gray-500 text-xs mb-6">
          Linked to Phone: +91 {phone}
        </p>

        <div className="flex gap-2 md:gap-3 mb-4">
          {otp.map((value, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el!)}
              type="text"
              maxLength={1}
              value={value}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onChange={(e) => handleChange(e.target.value, index)}
              className="w-10 h-12 md:w-14 md:h-14 text-center text-lg border-2 border-[#8048e2] rounded-md outline-none focus:ring-2 focus:ring-[#bd56e4]"
            />
          ))}
        </div>

        <div className="flex justify-between w-full max-w-xs mb-8 text-sm">
          <span className="text-gray-500">
            {timeLeft > 0 
              ? `00:${timeLeft.toString().padStart(2, "0")}` 
              : "Code expired"}
          </span>
          <button
            onClick={handleResend}
            disabled={timeLeft > 0 || isResending}
            className={`font-medium ${
              timeLeft > 0 || isResending 
                ? "text-gray-400 cursor-not-allowed" 
                : "text-[#8048e2] hover:underline"
            }`}
          >
            Resend OTP
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full max-w-xs px-8 py-3 rounded-md text-white font-medium bg-gradient-to-r from-[#8048e2] to-[#bd56e4] hover:opacity-90 transition disabled:opacity-70"
        >
          {loading ? "Verifying..." : "Submit"}
        </button>
      </div>

      <Footer />
    </div>
  );
};

export default MobileOtp;