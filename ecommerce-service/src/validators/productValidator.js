const Joi = require("joi");

const createSchema = Joi.object({
  name: Joi.string().min(1).required(),
  description: Joi.string().allow("").default(""),
  price: Joi.number().positive().required(),
  category: Joi.string().min(1).required(),
  stock: Joi.number().integer().min(0).required()
});

const updateSchema = Joi.object({
  name: Joi.string().min(1),
  description: Joi.string().allow(""),
  price: Joi.number().positive(),
  category: Joi.string().min(1),
  stock: Joi.number().integer().min(0)
}).min(1);

function validateCreate(req, res, next) {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  req.body = value;
  next();
}

function validateUpdate(req, res, next) {
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  req.body = value;
  next();
}

module.exports = { validateCreate, validateUpdate };
