const express=require('express');
const router=express.Router();
const catchAsync=require('../utils/catchAsync')
const Users=require('../controllers/users')
const passport = require('passport');
const { storeReturnTo, loginIpLimiter, loginLimiter, forgotPasswordLimiter } = require('../middleware');
router.route('/register')
     .get(Users.renderRegisterForm)
     .post(catchAsync(Users.createNewUser))

router.route('/login')     
    .get(Users.renderLoginForm)
    .post(loginIpLimiter,loginLimiter,storeReturnTo,passport.authenticate('local', {failureFlash: true, failureRedirect: '/login'}),Users.login );
     // use the storeReturnTo middleware to save the returnTo value from session to res.locals   
    // passport.authenticate logs the user in and clears req.session
    // Now we can use res.locals.returnTo to redirect the user after login
router.get('/logout', Users.logout);
router.route('/forgot-password')
    .get(Users.renderForgotForm)
    .post(forgotPasswordLimiter,catchAsync(Users.sendResetLink));

router.route('/reset-password/:token')
    .get(catchAsync(Users.renderResetForm))
    .post(catchAsync(Users.resetPassword));


module.exports=router;