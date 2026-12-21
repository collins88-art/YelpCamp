function cleanObject(obj) {
    if (!obj || typeof obj !== 'object') return;

    for (const key of Object.keys(obj)) {
        if (key.startsWith('$') || key.includes('.')) {
            delete obj[key];
        } else {
            cleanObject(obj[key]);
        }
    }
}
module.exports = (req, res, next) => {
    cleanObject(req.body);
    cleanObject(req.params);
    next();
};