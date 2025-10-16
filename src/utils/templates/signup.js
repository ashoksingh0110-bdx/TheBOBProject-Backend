export const signupTemplate = `<!DOCTYPE html>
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
            background-color: #007bff;
            color: #ffffff;
            padding: 20px;
            text-align: center;
        }
        .email-header h1 {
            margin: 0;
            font-size: 24px;
        }
        .email-body {
            padding: 20px;
            color: #333333;
        }
        .email-body p {
            margin: 0 0 15px;
            line-height: 1.6;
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
        .cta-button {
            display: inline-block;
            background-color: #007bff;
            color: #ffffff;
            padding: 10px 20px;
            border-radius: 4px;
            text-decoration: none;
            font-size: 16px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="email-header">
            <h1>Welcome to Abc Technologies!</h1>
        </div>

        <!-- Body -->
        <div class="email-body">
            <p>Hi {{name}},</p>
            <p>Thank you for signing up with <strong>Abc Technologies</strong>. We're thrilled to have you on board!</p>
            <p>With your account, you can now access our platform and explore the amazing features we offer.</p>
            <p>If you have any questions or need assistance, feel free to reach out to our support team at <a href="mailto:support@abctech.com">support@abctech.com</a>.</p>
            <p>To get started, click the button below to verify your email and complete your signup:</p>
            <a href="[Verification Link]" class="cta-button">Verify Email</a>
            <p>We look forward to helping you achieve great things!</p>
            <p>Best regards,</p>
            <p>The Abc Technologies Team</p>
        </div>

        <!-- Footer -->
        <div class="email-footer">
            <p>&copy; 2025 Abc Technologies. All rights reserved.</p>
            <p><a href="https://www.abctech.com/privacy-policy">Privacy Policy</a> | <a href="https://www.abctech.com/terms-of-service">Terms of Service</a></p>
        </div>
    </div>
</body>
</html>
`