
export const otpEmailTemplate = ({
    title,
    name,
    otp,
    expiresIn = 10
}) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>

    <body style="margin:0; padding:30px; background:#f4f4f4;
                 font-family:Arial,sans-serif;">

        <div style="max-width:500px; margin:auto; background:#fff;
                    padding:35px; border-radius:10px;">

            <h2 style="color:#0AAD0A; text-align:center;">
                SARHA_APP
            </h2>

            <h2 style="color:#333;">${title}</h2>

            <p>Hello ${name},</p>

            <p>
                Use the following One-Time Password (OTP)
                to complete your request.
            </p>

            <div style="background:#f4f4f4; padding:20px;
                        text-align:center; border-radius:8px;
                        margin:25px 0;">

                <h1 style="letter-spacing:10px; color:#0AAD0A;
                           margin:0;">
                    ${otp}
                </h1>

            </div>

            <p>
                This OTP will expire in
                <strong>${expiresIn} minutes</strong>.
            </p>

            <p>
                If you didn't request this action,
                please ignore this email.
            </p>

            <hr style="border:none; border-top:1px solid #eee;">

            <p style="font-size:12px; color:#888; text-align:center;">
                © ${new Date().getFullYear()} Sarha_App.
                All rights reserved.
            </p>

        </div>
    </body>
    </html>
    `;
};
