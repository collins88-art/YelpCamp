const User=require('../models/user');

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

