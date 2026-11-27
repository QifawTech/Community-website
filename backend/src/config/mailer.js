
const escapeHtml = (value) => {
  return String(value ?? 'N/A').replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[char];
  });
};

// Send registration notification to Admin using MXroute HTTPS API
const sendAdminEmail = async (businessDetails) => {
  try {
    const server = process.env.SMTP_HOST;
    const senderEmail = process.env.EMAIL_USER;
    const password = process.env.EMAIL_PASS;
    const adminEmail = process.env.ADMIN_EMAIL || senderEmail;

    // Validate configuration
    if (!server || !senderEmail || !password || !adminEmail) {
      throw new Error('MXroute email configuration is missing in .env');
    }

    const businessName = escapeHtml(businessDetails.businessName);
    const fullName = escapeHtml(businessDetails.fullName);
    const phone = escapeHtml(businessDetails.phone);
    const category = escapeHtml(businessDetails.category);
    const applicantEmail = escapeHtml(businessDetails.email);

    const subject = `New Business Registration - ${String(
      businessDetails.businessName || 'New Business'
    ).replace(/[\r\n]/g, ' ')}`;

    const html = `
      <div style="font-family:Arial,sans-serif;padding:20px;color:#333;">
        <h2 style="color:#dc3545;">New Business Registration</h2>

        <p>Hello Admin,</p>
        <p>A new business has registered on Genfounders.</p>

        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:10px;border:1px solid #ddd;">
              <strong>Business Name</strong>
            </td>
            <td style="padding:10px;border:1px solid #ddd;">
              ${businessName}
            </td>
          </tr>

          <tr>
            <td style="padding:10px;border:1px solid #ddd;">
              <strong>Owner Name</strong>
            </td>
            <td style="padding:10px;border:1px solid #ddd;">
              ${fullName}
            </td>
          </tr>

          <tr>
            <td style="padding:10px;border:1px solid #ddd;">
              <strong>Phone</strong>
            </td>
            <td style="padding:10px;border:1px solid #ddd;">
              ${phone}
            </td>
          </tr>

          <tr>
            <td style="padding:10px;border:1px solid #ddd;">
              <strong>Category</strong>
            </td>
            <td style="padding:10px;border:1px solid #ddd;">
              ${category}
            </td>
          </tr>

          <tr>
            <td style="padding:10px;border:1px solid #ddd;">
              <strong>Email</strong>
            </td>
            <td style="padding:10px;border:1px solid #ddd;">
              ${applicantEmail}
            </td>
          </tr>
        </table>

        <p style="margin-top:20px;">
          Status: <strong>Pending Approval</strong>
        </p>

        <p>Please login to the Admin Dashboard to review this registration.</p>
      </div>
    `;

    // Send email through MXroute HTTPS API
    const response = await fetch('https://smtpapi.mxroute.com/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        server,
        username: senderEmail,
        password,
        from: senderEmail,
        to: adminEmail,
        subject,
        body: html
      }),
      signal: AbortSignal.timeout(20000)
    });

    const responseText = await response.text();

console.log("MXroute API Status:", response.status);
console.log("MXroute API Response:", responseText);

let result = {};

try {
  result = JSON.parse(responseText);
} catch {
  console.error("Invalid API response:", responseText);
}

if (!response.ok || result.success !== true) {
  console.error("MXroute Email Failed:", result.message || responseText);
  return false;
}

console.log("Admin email sent successfully!");
return true;

    console.log('Admin notification email sent successfully');
    console.log('MXroute response:', result.message);

    return true;

  } catch (error) {
    console.error('========== ADMIN EMAIL ERROR ==========');
    console.error('Message:', error.message);
    console.error('=======================================');

    return false;
  }
};

module.exports = { sendAdminEmail };
