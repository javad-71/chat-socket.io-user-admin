const express = require('express');
const router = express.Router();
const path = require('path');

// مسیر صفحه ادمین
router.route('/')
.get( (req, res) => {
    console.log('درخواست به صفحه ادمین دریافت شد');
 res.sendFile(path.join(__dirname, '..','public', 'views','admin.html'));
});

module.exports = router;
