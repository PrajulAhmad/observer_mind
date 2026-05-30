const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { contactFormSchema } = require('../utils/validationSchemas');
const { sendEmail } = require('../utils/email');

router.post('/', validate(contactFormSchema), async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const contactHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>New Contact Form Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <br/>
        <p><strong>Message:</strong></p>
        <p style="background: #f9f9f9; padding: 15px; border-radius: 4px; white-space: pre-wrap;">${message}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;" />
        <p style="font-size: 12px; color: #888;">Submitted from Consciousness Journal contact form.</p>
      </div>
    `;

    await sendEmail({
      to: 'hello@consciousness.journal',
      subject: `New Inquiry from ${name} (${email})`,
      html: contactHtml
    });

    return res.status(200).json({
      success: true,
      message: 'Thank you for reaching out! We will get back to you shortly.'
    });
  } catch (error) {
    console.error('Contact form submission error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while submitting your message.'
    });
  }
});

module.exports = router;
