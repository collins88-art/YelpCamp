maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'map',
    style: maptilersdk.MapStyle.STREETS,
    center: campCoordinates,
    zoom: 13
});

const popup = new maptilersdk.Popup({ offset: 25 })
    .setHTML(`<h6>${campTitle}</h6><p>${campLocation}</p>`);

const marker = new maptilersdk.Marker({ size: 's' })
    .setLngLat(campCoordinates)
    .setPopup(popup);
map.addMarker(marker);
