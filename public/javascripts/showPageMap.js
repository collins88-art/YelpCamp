maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'map',
    style: maptilersdk.MapStyle.STREETS,
    center: campCoordinates,
    zoom: 10
});