// const express = require('express');
// const router = express.Router();
// const { register, login, getPublicCategories } = require('../controllers/authController');

// router.post('/register', register);
// router.post('/login', login);
// router.get('/categories', getPublicCategories);

// module.exports = router;



const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getPublicCategories,
  getReferrerInfo
} = require('../controllers/authController');

// Businessman Registration
router.post('/register', register);

// User Login
router.post('/login', login);

// Public Business Categories
router.get('/categories', getPublicCategories);

// Public Referrer Information
router.get('/referrer/:id', getReferrerInfo);

module.exports = router;
