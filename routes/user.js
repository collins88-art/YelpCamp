const express=require('express');
const router=express.Router();
const catchAsync=require('../utils/catchAsync')
const User=require('../models/user');
const Users=require('../controllers/users')
const passport = require('passport');
const { storeReturnTo } = require('../middleware');

router.get('/register',Users.renderRegisterForm);

router.post('/register',catchAsync(Users.createNewUser));

router.get('/login',Users.renderLoginForm);

router.post('/login',
    // use the storeReturnTo middleware to save the returnTo value from session to res.locals
    storeReturnTo,
    // passport.authenticate logs the user in and clears req.session
    passport.authenticate('local', {failureFlash: true, failureRedirect: '/login'}),
    // Now we can use res.locals.returnTo to redirect the user after login
   Users.login );

router.get('/logout', Users.logout);

module.exports=router;