// the page leaves its data in a JSON block (see campgrounds/index.ejs)
const { maptilerKey, campgrounds } = JSON.parse(document.getElementById('cluster-map-data').textContent);

maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'cluster-map',
    style: maptilersdk.MapStyle.STREETS,
    center: [-98, 39], // only used for a moment, before fitBounds
    zoom: 3
});

map.on('load', () => {
    map.addSource('campgrounds', {
        type: 'geojson',
        data: campgrounds,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
    });

    // frame the map so every campground fits
    if (campgrounds.features.length > 0) {
        const bounds = new maptilersdk.LngLatBounds();
        for (const camp of campgrounds.features) {
            bounds.extend(camp.geometry.coordinates);
        }
        map.fitBounds(bounds, { padding: 50 });
    }

    // group circles: darker and bigger as groups grow
    map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'campgrounds',
        filter: ['has', 'point_count'],
        paint: {
            'circle-color': ['step', ['get', 'point_count'], '#a6d8f0', 10, '#3b8fd1', 30, '#0b3c7a'],
            'circle-radius': ['step', ['get', 'point_count'], 15, 10, 22, 30, 30]
        }
    });

    // number on each group
    map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'campgrounds',
        filter: ['has', 'point_count'],
        layout: {
            'text-field': '{point_count_abbreviated}',
            'text-size': 12
        }
    });

    // single campgrounds
    map.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'campgrounds',
        filter: ['!', ['has', 'point_count']],
        paint: {
            'circle-color': '#11b4da',
            'circle-radius': 5,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#fff'
        }
    });

    // click a group to zoom in until it splits
    map.on('click', 'clusters', async (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
        const clusterId = features[0].properties.cluster_id;
        const zoom = await map.getSource('campgrounds').getClusterExpansionZoom(clusterId);
        map.easeTo({ center: features[0].geometry.coordinates, zoom });
    });

    // click a single campground: name (as a link) + short description
    map.on('click', 'unclustered-point', (e) => {
        const { id, title, description } = e.features[0].properties;
        const coordinates = e.features[0].geometry.coordinates.slice();

        const box = document.createElement('div');

        const link = document.createElement('a');
        link.href = `/campgrounds/${id}`;
        link.textContent = title;

        const heading = document.createElement('strong');
        heading.appendChild(link);

        const text = document.createElement('p');
        text.textContent = description;

        box.appendChild(heading);
        box.appendChild(text);

        new maptilersdk.Popup()
            .setLngLat(coordinates)
            .setDOMContent(box)
            .addTo(map);
    });

    // hand cursor over anything clickable
    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
    map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; });
});