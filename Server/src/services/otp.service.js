import transporter from "../configs/mailer.js";

const otpStore = {};
const attemptStore = {};

const OTP_TTL_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000; // Block for 15 minutes after max attempts
const MAIL_TIMEOUT_MS = 15000;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const withTimeout = (promise, timeoutMs) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const timeoutError = new Error("SMTP request timed out");
      timeoutError.statusCode = 504;
      reject(timeoutError);
    }, timeoutMs);

    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });

export const sendOTPService = async (email) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    const error = new Error("Email is required");
    error.statusCode = 400;
    throw error;
  }

  // Check rate limit / attempts
  const now = Date.now();
  if (!attemptStore[normalizedEmail]) {
    attemptStore[normalizedEmail] = { count: 0, firstAttempt: now, blockedUntil: null };
  }

  const userAttempt = attemptStore[normalizedEmail];

  if (userAttempt.blockedUntil && now < userAttempt.blockedUntil) {
    const error = new Error("Too many attempts. Please try again later.");
    error.statusCode = 429;
    throw error;
  } else if (userAttempt.blockedUntil && now > userAttempt.blockedUntil) {
    // Reset after block duration expires
    userAttempt.count = 0;
    userAttempt.blockedUntil = null;
    userAttempt.firstAttempt = now;
  }

  if (userAttempt.count >= MAX_ATTEMPTS) {
    userAttempt.blockedUntil = now + BLOCK_DURATION_MS;
    const error = new Error("Maximum attempts reached. You are blocked for 15 minutes.");
    error.statusCode = 429;
    throw error;
  }

  // Increment attempt
  userAttempt.count += 1;

  const otp = Math.floor(100000 + Math.random() * 900000);
  console.log("OTP generated for:", normalizedEmail, "Attempt:", userAttempt.count);

  otpStore[normalizedEmail] = {
    otp,
    expires: now + OTP_TTL_MS,
  };

  try {
    const info = await withTimeout(
      transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: normalizedEmail,
        subject: "Your OTP Verification Code",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h2 style="text-align: center; color: #333;">OTP Verification</h2>
            <p>Dear user,</p>
            <p>Your One-Time Password (OTP) for verification is:</p>
            <h1 style="text-align: center; color: #007bff; letter-spacing: 5px;">${otp}</h1>
            <p>This OTP is valid for exactly <strong>60 seconds</strong>. Do not share this with anyone.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `,
      }),
      MAIL_TIMEOUT_MS,
    );

    if (info.accepted?.length > 0) {
      return { success: true, ttl: Math.floor(OTP_TTL_MS / 1000) };
    }

    const error = new Error("Email was not accepted by SMTP server");
    error.statusCode = 502;
    throw error;
  } catch (error) {
    delete otpStore[normalizedEmail];
    console.error("Error sending OTP email:", error);

    if (error?.responseCode === 535 || /invalid login/i.test(error?.message || "")) {
      const authError = new Error(
        "SMTP authentication failed. Verify SMTP_USER and SMTP_PASS (use mailbox/app password)."
      );
      authError.statusCode = 502;
      throw authError;
    }

    if (error?.statusCode === 504 || /timed out/i.test(error?.message || "")) {
      const timeoutError = new Error("SMTP server timeout while sending OTP");
      timeoutError.statusCode = 504;
      throw timeoutError;
    }

    const sendError = new Error("Failed to send OTP email");
    sendError.statusCode = error?.statusCode || 500;
    throw sendError;
  }
};

export const verifyOTPService = (email, otp) => {
  const normalizedEmail = normalizeEmail(email);
  const record = otpStore[normalizedEmail];

  if (!record) {
    return false;
  }

  if (Date.now() > record.expires) {
    delete otpStore[normalizedEmail];
    return "expired";
  }

  const isValid = String(record.otp) === String(otp);

  if (isValid) {
    delete otpStore[normalizedEmail];
    // Reset attempt count upon successful verification
    if (attemptStore[normalizedEmail]) {
      attemptStore[normalizedEmail].count = 0;
      attemptStore[normalizedEmail].blockedUntil = null;
    }
  }

  return isValid;
};
