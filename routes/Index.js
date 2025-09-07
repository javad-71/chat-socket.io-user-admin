const express = require('express');
const path = require('path');
const router = express.Router();


// مسیر صفحه اصلی
router.route('/')
.get( (req, res) => {
    console.log('درخواست به صفحه اصلی دریافت شد');
    console.log(path.join(__dirname, '..','public', 'views','user.html'))
  res.sendFile(path.join(__dirname, '..','public', 'views','user.html'));
});

module.exports = router;
