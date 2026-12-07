const router = require('express').Router();
const validate = require('../middleware/validate');
const { loginSchema } = require('../validations/login.validation');
const { login } = require('../controllers/login.controller');

router.post('/login', validate(loginSchema), login);

module.exports = router;