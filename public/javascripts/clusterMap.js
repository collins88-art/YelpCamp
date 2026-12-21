
maptilersdk.config.apiKey = maptilerKey;

const map = new maptilersdk.Map({
    container: 'cluster-map',
    style: maptilersdk.MapStyle.STREETS,
    center: [0, 20],
    zoom: 3 // whole world
});

// can't add anything until the map has loaded
map.on('load', () => {
    // test data for now, swap for campgrounds later
    map.addSource('campgrounds', {
        type: 'geojson',
        data: campgrounds,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
    });

    // group circles: bigger and a different colour at 100 and 750
    map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'campgrounds',
        filter: ['has', 'point_count'],
        paint: {
            'circle-color': ['step', ['get', 'point_count'], 
            '#a6d8f0', 
            10, 
            '#3b8fd1',
             30, 
             '#0b3c7a'],
            'circle-radius': ['step', ['get', 'point_count'], 
            15, 
            10, 
            20, 
            30, 
            25
        ]
        }
    });

    // number on top of each group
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

    // single points (not in a group)
    map.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'campgrounds',
        filter: ['!', ['has', 'point_count']],
        paint: {
            'circle-color': '#11b4da',
            'circle-radius': 4,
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

    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
});

// single campground: popup with a link to its page
map.on('click', 'unclustered-point', (e) => {
    const { id, title, description } = e.features[0].properties;
    const coordinates = e.features[0].geometry.coordinates.slice();

    // one box to hold everything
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

map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'pointer'; });
map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; }); 