// New campground page: copies what you type into the preview card
const fields = [
    { input: 'title', output: 'preview-title', empty: 'Your campground' },
    { input: 'location', output: 'preview-location', empty: 'Location' },
    { input: 'description', output: 'preview-description', empty: 'Your description goes here.' },
    { input: 'price', output: 'preview-price', empty: '$0', format: formatPrice }
];

// same rule as the list page: $20, but $20.50
function formatPrice(value) {
    const price = Number(value);
    return '$' + (Number.isInteger(price) ? price : price.toFixed(2));
}

function updateText({ input, output, empty, format }) {
    const value = document.getElementById(input).value.trim();
    const target = document.getElementById(output);

    // textContent (not innerHTML) so typed HTML is shown as plain text
    target.textContent = value ? (format ? format(value) : value) : empty;
    target.classList.toggle('preview-empty', !value);
}

const imageInput = document.getElementById('image');
const photo = document.getElementById('preview-photo');
const noPhoto = document.querySelector('.preview .no-photo');
let photoUrl = null;

function updatePhoto() {
    const [firstFile] = imageInput.files;

    // free the previous photo's memory before showing another
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = firstFile ? URL.createObjectURL(firstFile) : null;

    if (photoUrl) photo.src = photoUrl;
    else photo.removeAttribute('src');

    photo.hidden = !photoUrl;
    noPhoto.hidden = Boolean(photoUrl);
}

fields.forEach((field) => {
    document.getElementById(field.input).addEventListener('input', () => updateText(field));
});
imageInput.addEventListener('change', updatePhoto);

// runs on load and when the browser's Back button restores a half-filled form
window.addEventListener('pageshow', () => {
    fields.forEach(updateText);
    updatePhoto();
});
