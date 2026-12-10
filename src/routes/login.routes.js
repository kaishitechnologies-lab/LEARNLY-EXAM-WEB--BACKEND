const router = require('express').Router();
const validate = require('../middleware/validate');
const { loginSchema } = require('../validations/login.validation');
const { login } = require('../controllers/login.controller');
const { loginRateLimiter } = require('../middleware/loginRateLimiter');

router.post('/login', loginRateLimiter, validate(loginSchema), login);

module.exports = router;