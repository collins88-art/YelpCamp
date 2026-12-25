// read the chart data the page left for us
const { states, prices } = JSON.parse(document.getElementById('stats-data').textContent);

const CAMP_GREEN = '#2f6b4f';

// campgrounds per state or country: sideways bars, so long names fit
new Chart(document.getElementById('regionChart'), {
    type: 'bar',
    data: {
        labels: states.labels,
        datasets: [{ label: 'Campgrounds', data: states.counts, backgroundColor: CAMP_GREEN }]
    },
    options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 } } }
    }
});

// campgrounds per price range: upright bars, cheapest on the left
new Chart(document.getElementById('priceChart'), {
    type: 'bar',
    data: {
        labels: prices.labels,
        datasets: [{ label: 'Campgrounds', data: prices.counts, backgroundColor: CAMP_GREEN }]
    },
    options: {
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
});