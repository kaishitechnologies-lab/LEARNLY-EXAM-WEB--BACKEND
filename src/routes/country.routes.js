const router = require('express').Router();
const authenticate = require('../middleware/authenticate');
const { getCountries } = require('../controllers/country.controller');

router.get('/', authenticate, getCountries);

module.exports = router;