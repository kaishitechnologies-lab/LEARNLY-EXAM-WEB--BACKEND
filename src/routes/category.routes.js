const router = require('express').Router();
const authenticate = require('../middleware/authenticate');
const { getCategories } = require('../controllers/category.controller');

router.get('/', authenticate, getCategories);

module.exports = router;