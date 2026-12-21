// the page leaves its data in a JSON block (see campgrounds/show.ejs)
const { maptilerKey, campCoordinates, campTitle, campLocation } = JSON.parse(document.getElementById('show-map-data').textContent);

maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'map',
    style: maptilersdk.MapStyle.STREETS,
    center: campCoordinates,
    zoom: 13
});

// build the popup with textContent, so a title can never run as HTML
const box = document.createElement('div');

const heading = document.createElement('h6');
heading.textContent = campTitle;

const text = document.createElement('p');
text.textContent = campLocation;

box.appendChild(heading);
box.appendChild(text);

const popup = new maptilersdk.Popup({ offset: 25 })
    .setDOMContent(box);

const marker = new maptilersdk.Marker({ size: 's' })
    .setLngLat(campCoordinates)
    .setPopup(popup);
map.addMarker(marker);
