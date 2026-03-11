import * as d3 from 'd3';

export class Globe {
    constructor(containerId, data, onSync, onClick) {
        this.container = d3.select(containerId);
        this.data = data;
        this.onSync = onSync; // Callback for syncing with 2D Map
        this.onClick = onClick; // Callback for clicking a country

        const node = this.container.node();
        this.width = node.clientWidth;
        this.height = node.clientHeight;

        this.projection = d3.geoOrthographic()
            .scale(Math.min(this.width, this.height) / 2.2)
            .translate([this.width / 2, this.height / 2])
            .clipAngle(90) // Only show front half
            .precision(0.1);

        this.path = d3.geoPath().projection(this.projection);
        this.svg = this.container.append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${this.width} ${this.height}`);

        this.setupInteraction();
        this.init();
    }

    init() {
        // Water (Sphere)
        this.svg.append('path')
            .datum({ type: 'Sphere' })
            .attr('class', 'sphere')
            .attr('d', this.path);

        // Graticule (Grid lines)
        const graticule = d3.geoGraticule();
        this.svg.append('path')
            .datum(graticule)
            .attr('class', 'graticule')
            .attr('d', this.path);

        // Land / Countries
        this.countries = this.svg.append('g').attr('class', 'countries');

        this.countryPaths = this.countries.selectAll('.land')
            .data(this.data.features)
            .enter()
            .append('path')
            .attr('class', 'land')
            .attr('d', this.path)
            .attr('id', d => `globe-country-${d.id}`)
            .on('click', (event, d) => {
                // Handle click event (Highlight & show info)
                event.stopPropagation();
                this.onClick(d);
            });
    }

    setupInteraction() {
        this.initialScale = this.projection.scale();

        const drag = d3.drag()
            .on('drag', (event) => {
                const rotate = this.projection.rotate();
                const k = 75 / this.projection.scale(); // Sensitivity
                this.projection.rotate([
                    rotate[0] + event.dx * k,
                    rotate[1] - event.dy * k
                ]);
                this.render();
                // Notify 2D map to sync its center and pass scale factor (current / initial)
                if (this.onSync) this.onSync(this.projection.rotate(), this.projection.scale() / this.initialScale);
            });

        this.svg.call(drag);

        // Add mouse wheel zoom
        this.container.node().addEventListener('wheel', (event) => {
            event.preventDefault(); // Stop page scrolling
            let scale = this.projection.scale();
            const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1; // 10% step
            scale = Math.max(this.initialScale * 0.5, Math.min(this.initialScale * 8, scale * zoomFactor));
            this.projection.scale(scale);
            this.render();
            if (this.onSync) this.onSync(this.projection.rotate(), scale / this.initialScale);
        }, { passive: false });
    }

    render() {
        this.svg.selectAll('.sphere').attr('d', this.path);
        this.svg.selectAll('.graticule').attr('d', this.path);
        this.svg.selectAll('.land').attr('d', this.path);
    }

    setRotate(rotation) {
        this.projection.rotate(rotation);
        this.render();
    }

    highlightFeature(feature) {
        this.svg.selectAll('.land').classed('active', false);
        if (feature) {
            this.svg.select(`#globe-country-${feature.id}`).classed('active', true);
        }
    }
}
