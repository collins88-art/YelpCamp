maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'map',
    style: maptilersdk.MapStyle.STREETS,
    center: campCoordinates,
    zoom: 13
});

const marker = new maptilersdk.Marker({ size: 's' })
    .setLngLat(campCoordinates);

map.addMarker(marker);
    