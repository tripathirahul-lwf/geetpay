import { sendOTPService, verifyOTPService } from "../services/otp.service.js";

export const sendOTP = async (req, res, next) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const result = await sendOTPService(email);
    return res.status(200).json({ success: true, message: "OTP sent", data: result });
  } catch (err) {
    if (err.statusCode === 429) {
      return res.status(429).json({ success: false, message: err.message });
    }
    return next(err);
  }
};

export const verifyOTP = (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP are required" });
  }

  const result = verifyOTPService(email, otp);

  if (result === true) {
    return res.status(200).json({ success: true, message: "OTP Verified" });
  }

  if (result === "expired") {
    return res.status(400).json({ success: false, message: "OTP Expired" });
  }

  return res.status(400).json({ success: false, message: "Invalid OTP" });
};
