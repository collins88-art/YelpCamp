
// Our functions to protect user input
const escapeRegex=(text)=> text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Reading and  Validating the search text 
const readText= (value) => (typeof value === 'string'? value.trim().slice(0,50):'')
// Reading and validating price
const readPrice=(value)=>{
    if(typeof value !== 'string' || value.trim()==='') return null
    const number=Number(value)
    return Number.isFinite(number) && number >=0 ? number: null
}
// the only sort orders we allow: a whitelist. Never sort by whatever the browser sends
const SORTS = {
    newest:    { label: 'Newest',             order: { _id: -1 } },
    rating:    { label: 'Best rated',         order: { avgRating: -1, reviewCount: -1, _id: -1 } },
    priceLow:  { label: 'Price: low to high', order: { price: 1, _id: -1 } },
    priceHigh: { label: 'Price: high to low', order: { price: -1, _id: -1 } }
};
const readSort=(value) => typeof value ==='string'&& Object.hasOwn(SORTS,value) ? value :'newest'

module.exports={escapeRegex,readText,readPrice,SORTS,readSort}