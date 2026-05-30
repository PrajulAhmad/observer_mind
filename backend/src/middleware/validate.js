const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], { abortEarly: false });
    if (error) {
      const details = error.details.reduce((acc, current) => {
        acc[current.path[0]] = current.message;
        return acc;
      }, {});
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details
      });
    }
    next();
  };
};

module.exports = validate;
