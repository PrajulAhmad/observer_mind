const Joi = require('joi');

const newsletterSubscribeSchema = Joi.object({
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Please enter a valid email address.',
    'any.required': 'Email is required.'
  })
});

const adminLoginSchema = Joi.object({
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Please enter a valid email address.',
    'any.required': 'Email is required.'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters.',
    'any.required': 'Password is required.'
  })
});

const contactFormSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.min': 'Name must be at least 2 characters.',
    'any.required': 'Name is required.'
  }),
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Please enter a valid email address.',
    'any.required': 'Email is required.'
  }),
  message: Joi.string().trim().min(10).max(5000).required().messages({
    'string.min': 'Message must be at least 10 characters.',
    'any.required': 'Message is required.'
  })
});

const articleSchema = Joi.object({
  title: Joi.string().trim().required(),
  slug: Joi.string().trim().pattern(/^[a-z0-9-_]+$/).required().messages({
    'string.pattern.base': 'Slug must be URL-safe (only lowercase letters, numbers, hyphens, and underscores).'
  }),
  summary: Joi.string().trim().required(),
  body: Joi.string().trim().required(),
  readTimeMinutes: Joi.number().integer().min(1).required(),
  isFeatured: Joi.boolean().default(false),
  category: Joi.string().trim().allow(null, ''),
  publishedAt: Joi.date().allow(null, '')
});

const quoteSchema = Joi.object({
  text: Joi.string().trim().required(),
  author: Joi.string().trim().allow(null, ''),
  isFeatured: Joi.boolean().default(false)
});

// Since ebooks and discourses are sent as multipart form-data,
// their metadata will be parsed from req.body and validated.
const ebookMetadataSchema = Joi.object({
  title: Joi.string().trim().required(),
  subtitle: Joi.string().trim().allow(null, ''),
  description: Joi.string().trim().allow(null, '')
});

const discourseMetadataSchema = Joi.object({
  title: Joi.string().trim().required(),
  category: Joi.string().trim().required(),
  durationMinutes: Joi.number().integer().min(1).required(),
  sortOrder: Joi.number().integer().min(1).required()
});

module.exports = {
  newsletterSubscribeSchema,
  adminLoginSchema,
  contactFormSchema,
  articleSchema,
  quoteSchema,
  ebookMetadataSchema,
  discourseMetadataSchema
};
