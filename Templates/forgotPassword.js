
exports.resetPasswordTemplate = (name, resetUrl) => {
  return `
    <html>
      <head>
        <title>Reset Password</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
          }
          h1 {
            text-align: center;
            margin-bottom: 20px;
          }
          a {
            text-decoration: none;
            color: #333;
            padding: 10px 20px;
            background-color: #f2f2f2;
            border: none;
            border-radius: 5px;
            margin-top: 20px;
          }
        </style>
      </head>
      <body>
        <h1>Reset Password</h1>
        <p>Dear ${name},</p>
        <p>Click on the link
        below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will be valid for 24 hours.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Thank you!</p>
        <p>Regards,</p>
        <p>Team</p>
        <p>Your Team</p>
        </body>
        </html>
        `;
};
