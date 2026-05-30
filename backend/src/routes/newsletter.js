const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const prisma = require('../utils/db');
const validate = require('../middleware/validate');
const { newsletterSubscribeSchema } = require('../utils/validationSchemas');
const { sendEmail } = require('../utils/email');

router.post('/subscribe', validate(newsletterSubscribeSchema), async (req, res) => {
  try {
    const { email } = req.body;

    let subscriber = await prisma.newsletter.findUnique({
      where: { email }
    });

    const token = crypto.randomBytes(24).toString('hex');

    if (subscriber) {
      if (subscriber.isActive) {
        return res.status(200).json({
          success: true,
          message: 'You are already subscribed to our newsletter!'
        });
      }

      subscriber = await prisma.newsletter.update({
        where: { email },
        data: {
          isActive: true,
          unsubscribeToken: token
        }
      });
    } else {
      subscriber = await prisma.newsletter.create({
        data: {
          email,
          unsubscribeToken: token
        }
      });
    }

    const unsubscribeLink = `${req.protocol}://${req.get('host')}/api/newsletter/unsubscribe?token=${token}`;
    const welcomeHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>Welcome to the Consciousness Journal Community</h2>
        <p>Thank you for joining our community of seekers. We share writings, audio sessions, and reflective essays exploring the nature of mind, intelligence, and freedom.</p>
        <br/>
        <p>Warmly,</p>
        <p>The Consciousness Team</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;" />
        <p style="font-size: 12px; color: #888;">
          You can <a href="${unsubscribeLink}">unsubscribe at any time</a>.
        </p>
      </div>
    `;

    await sendEmail({
      to: email,
      subject: 'Welcome to the Consciousness Journal Community',
      html: welcomeHtml
    });

    return res.status(201).json({
      success: true,
      message: 'Successfully subscribed to the newsletter!'
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred during subscription.'
    });
  }
});

router.get('/unsubscribe', async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).send('<h1>Invalid Link</h1><p>No token provided.</p>');
    }

    const subscriber = await prisma.newsletter.findUnique({
      where: { unsubscribeToken: token }
    });

    if (!subscriber) {
      return res.status(404).send('<h1>Invalid Link</h1><p>Unsubscribe link is invalid or expired.</p>');
    }

    if (!subscriber.isActive) {
      return res.send('<h1>Already Unsubscribed</h1><p>You have already unsubscribed from our newsletter.</p>');
    }

    await prisma.newsletter.update({
      where: { id: subscriber.id },
      data: { isActive: false }
    });

    return res.send('<h1>Successfully Unsubscribed</h1><p>You have been unsubscribed from the Consciousness Journal newsletter.</p>');
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    return res.status(500).send('<h1>Error</h1><p>An error occurred. Please try again later.</p>');
  }
});

module.exports = router;
