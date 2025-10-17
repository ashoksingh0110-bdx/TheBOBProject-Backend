export const otpTemplate = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .email-container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        .email-header {
            background: linear-gradient(
                93deg,
                var(--Body-Brand-Secondary, #e36bff) 0.17%,
                var(--Body-Brand-Primary, #47427c) 99.83%
            );
            color: #ffffff;
            padding: 10px;
            text-align: center;
        }
        .email-header h1 {
            margin: 0;
            font-size: 20px;
        }
        .email-body {
            padding: 20px;
            color: #333333;
            text-align: left;
        }
        .email-body p {
            margin: 0 0 8px 0;
            line-height: 1.6;
        }
        .otp-box {
            background: linear-gradient(
                93deg,
                var(--Body-Brand-Secondary, #e36bff) 0.17%,
                var(--Body-Brand-Primary, #47427c) 99.83%
            );
            color: #ffffff;
            font-size: 28px;
            letter-spacing: 4px;
            font-weight: bold;
            padding: 15px 0;
            border-radius: 10px;
            text-align: center;
            width: 200px;
            margin: 20px auto;
        }
        .email-footer {
            background-color: #f4f4f4;
            color: #666666;
            text-align: center;
            padding: 10px;
            font-size: 14px;
        }
        .email-footer a {
            color: #007bff;
            text-decoration: none;
        }
        @media screen and (max-width: 600px) {
            .otp-box {
                font-size: 24px;
                width: 180px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="email-header">
            <h1>Email Verification</h1>
        </div>

        <!-- Body -->
        <div class="email-body">
            <p>Hi {{name}},</p>
            <p>We received a request to verify your email address for your <strong>TheBOBProject</strong> account.</p>
            <p>Please use the OTP below to complete your verification. This OTP is valid for <strong>10 minutes</strong>.</p>

            <div class="otp-box">{{otp}}</div>

            <p>If you did not request this, you can safely ignore this email.</p>
            <p>Thank you for helping us keep your account secure.</p>
            <p style="margin-top:30px;">Best regards,</p>
            <p>The TheBOBProject Team</p>
        </div>

        <!-- Footer -->
        <div class="email-footer">
            <p>&copy; 2025 TheBOBProject. All rights reserved.</p>
            <p>
                <a href="https://www.thebobproject.co/privacy-policy" target="_blank">Privacy Policy</a> | 
                <a href="https://www.thebobproject.co/terms-and-conditions" target="_blank">Terms & Conditions</a>
            </p>
        </div>
    </div>
</body>
</html>`;
