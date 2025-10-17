import { randomInt, createHash, timingSafeEqual } from "crypto";

// Generate a 6-digit cryptographically secure OTP.
export const generateOtp = () => {
    return String(randomInt(100000, 1000000)); // 100000–999999
};

//  Hash OTP using SHA-256 for secure storage.
export const hashOtp = (otp) => {
    return createHash("sha256").update(otp).digest("hex");
};

//  Timing-safe comparison between two hashed OTPs.
export const verifyHashedOtp = (storedHash, providedOtp) => {
    const providedHash = hashOtp(providedOtp);
    if (!storedHash || !providedHash || storedHash.length !== providedHash.length)
        return false;
    return timingSafeEqual(Buffer.from(storedHash), Buffer.from(providedHash));
};
