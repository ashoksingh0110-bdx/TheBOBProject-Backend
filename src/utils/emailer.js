import nodemailer from "nodemailer";
import { ApiError } from "./ApiError.js";

export const sendMail = async (options) => {
  try {
    // console.log(process.env.SMPT_MAIL,process.env.SMPT_PASSWORD)
    const transporter = nodemailer.createTransport({
      host: process.env.SMPT_HOST,
      port: process.env.SMPT_PORT,
      // service: process.env.SMPT_SERVICE,
      secureConnection: process.env.SMPT_SECURE,
      requireTLS: process.env.SMPT_REQUIRETLS,
      auth: {
        user: process.env.SMPT_MAIL,
        pass: process.env.SMPT_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.SMPT_MAIL,
      to: options.email,
      subject: options.subject,
      html: options.message,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.log("Error while sending email", error);
    throw new ApiError(500, "Error while sending emai");
  }
};
