// Sends email through Brevo's HTTPS API.
// Render's free plan blocks normal email ports, so we can't use SMTP there.
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

module.exports.sendEmail= async({to,subject,text,HTML})=>{
    // if there's no key 
    if(!process.env.BREVO_API_KEY){
        console.log(`\n--- Email to ${to} ---\nSubject: ${subject}\n\n${text}\n----------\n`);
        return;
    }
    const res =await fetch(BREVO_URL,{
        method:'POST',
        headers:{
            'api-key':process.env.BREVO_API_KEY,
            'content-type':'application/json',
            accept:'application/json'
        },
        body:JSON.stringify({
            sender:{name:'YelpCamp',email:process.env.MAIL_FORM},
            to:[{email:to}],
            subject,
            textContent:text,
            htmlContent:html
        })
    });
    if(!res.ok){
        throw new Error(`Brevo error ${res.status}: ${await res.text()}`);
    }
}