const User=require('../models/user');
const mongoose=require('mongoose');
const crypto = require('crypto');
const { sendEmail } = require('../utils/mailer');

const RESET_LINK_MINUTES = 20;

// the token in the link works like a temporary password, so we only save its hash
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
// finds the user this link belongs to, but only if the link hasn't expired
const findUserByResetToken = token => User.findOne({
    resetPasswordHash: hashToken(token),
    // trusted: we wrote this $gt ourselves, so sanitizeFilter must leave it alone
    resetPasswordExpires: mongoose.trusted({ $gt: Date.now() })
});
module.exports.renderRegisterForm=(req,res)=>{
    res.render('users/register')
};
//create New User
module.exports.createNewUser=async(req,res,next)=>{
    try{
        const{username,email,password}=req.body;
        const user= new User({username,email});
        const registerUser=await User.register(user,password)
        //logging the person in
        req.login(registerUser,err => {
            if(err) return next(err);

        req.flash('success','Welcome to YelpCamp')
        res.redirect('/campgrounds')
        } )
        
    }catch(e){
        req.flash('error',e.message)
        res.redirect('/register')
    }
}
//renderLoginForm
module.exports.renderLoginForm=(req,res)=>{
    res.render('users/login')
}
//login
module.exports.login=(req, res) => {
        req.flash('success', 'Welcome back!');
        const redirectUrl = res.locals.returnTo || '/campgrounds';
        res.redirect(redirectUrl);
    }
    
//logout
module.exports.logout=(req, res, next) => {
    req.logout(function (err) {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Goodbye!');
        res.redirect('/campgrounds');
    });
}

module.exports.renderForgotForm = (req, res) => {
    res.render('users/forgot');
};

module.exports.sendResetLink= async(req,res) =>{
    const email=String(req.body.email ||'').trim();
    const message="If an account exists for that email, we've sent a link to reset your password.";
    // strength 2 ignores capital letters, so Kofi@Gmail.com still finds kofi@gmail.com
    const user=await User.findOne({email}).collation({locale:'en',strength:2});

    if(user){
        const token=crypto.randomBytes(32).toString('hex')
        user.resetPasswordHash=hashToken(token);
        user.resetPasswordExpires=Date.now() + RESET_LINK_MINUTES * 60 * 1000;
        await user.save();

        const link= `${process.env.BASE_URL}/reset-password/${token}`;
        try{
            await sendEmail({
                to:user.email,
                subject:'Reset your YelpCamp password',
                 text: `Hi ${user.username},\n\nClick this link to choose a new password:\n${link}\n\nIt works for ${RESET_LINK_MINUTES} minutes. If you didn't ask for this, you can ignore this email.`,
                html: `<p>Click the button to choose a new YelpCamp password.</p>
                       <p><a href="${link}" style="background:#2f6b4f;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;">Reset password</a></p>
                       <p>This link works for ${RESET_LINK_MINUTES} minutes. If you didn't ask for it, you can ignore this email.</p>`
            });
        } catch(e){
            console.log('Reset email failed',e.message)
        }
    }
    req.flash('success',message);
    res.redirect('/login');
}

module.exports.renderResetForm= async (req,res) =>{
    const {token}=req.params;
    const user = await findUserByResetToken(token)
    if(!user){
         req.flash('error', 'That reset link is invalid or has expired. Please ask for a new one.');
         return res.redirect('/forgot-password');
    }
    res.render('users/reset',{token})
}


module.exports.resetPassword = async (req, res, next) => {
    const { token } = req.params;
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    // check the link again: never trust that the GET check happened
    const user = await findUserByResetToken(token);
    if (!user) {
        req.flash('error', 'That reset link is invalid or has expired. Please ask for a new one.');
        return res.redirect('/forgot-password');
    }

    if (password.length < 8) {
        req.flash('error', 'Your password must be at least 8 characters.');
        return res.redirect(`/reset-password/${token}`);
    }
    if (password !== confirmPassword) {
        req.flash('error', "The two passwords don't match.");
        return res.redirect(`/reset-password/${token}`);
    }

    await user.setPassword(password);
    // tear up the slip so this link can't be used again
    user.resetPasswordHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    req.login(user, err => {
        if (err) return next(err);
        req.flash('success', 'Your password has been changed. Welcome back!');
        res.redirect('/campgrounds');
    });
};