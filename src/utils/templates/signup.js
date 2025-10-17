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
        }
        .email-body p {
            margin: 0 0 8px 0;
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
            background: linear-gradient(
    93deg,
    var(--Body-Brand-Secondary, #e36bff) 0.17%,
    var(--Body-Brand-Primary, #47427c) 99.83%
  );
            color: #ffffff;
            padding: 10px 20px;
            border-radius: 99px;
            text-decoration: none;
            font-size: 16px;
            margin: 10px auto;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="email-header">
            <h1>Welcome to TheBOBProject!</h1>
        </div>

        <!-- Body -->
        <div class="email-body">
            <p>Hi {{name}},</p>
            <p>Thank you for signing up with <strong>TheBOBProject</strong>. We're thrilled to have you on board!</p>
            <p>With your account, you can now access our platform and explore the amazing features we offer.</p>
            <p>If you have any questions or need assistance, feel free to reach out to our support team at <a href="mailto:support@thebobproject.co" target="_blank">support@thebobproject.co</a>.</p>
            <p>We look forward to helping you achieve great things!</p>
            <p style="margin-top:30px;">Best regards,</p>
            <p>The TheBOBProject Team</p>
        </div>

        <!-- Footer -->
        <div class="email-footer">
            <p>&copy; 2025 TheBOBProject. All rights reserved.</p>
            <p><a href="https://www.thebobproject.co/privacy-policy" target="_blank">Privacy Policy</a> | <a href="https://www.thebobproject.co/terms-and-conditions" target="_blank">Terms & Conditions</a></p>
        </div>
    </div>
</body>
</html>
`



