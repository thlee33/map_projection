import * as d3 from 'd3';
import { geoMollweide, geoBonne } from 'd3-geo-projection';

export class Map2D {
    constructor(containerId, data, onClick) {
        this.container = d3.select(containerId);
        this.data = data;
        this.onClick = onClick;

        const node = this.container.node();
        this.width = node.clientWidth;
        this.height = node.clientHeight;

        this.projections = {
            'Mercator': d3.geoMercator(),
            'Mollweide': geoMollweide(),
            'Bonne': geoBonne().parallel(45),
            'Equirectangular': d3.geoEquirectangular(),
            'Orthographic': d3.geoOrthographic()
        };

        this.currentProjName = 'Mercator';
        this.projection = this.projections[this.currentProjName]
            .scale(this.width / 6)
            .translate([this.width / 2, this.height / 2]);

        this.path = d3.geoPath().projection(this.projection);

        this.svg = this.container.append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${this.width} ${this.height}`);

        this.setupZoom();
        this.init();
    }

    init() {
        this.g = this.svg.append('g');

        // Water (Sphere)
        this.g.append('path')
            .datum({ type: 'Sphere' })
            .attr('class', 'sphere')
            .attr('d', this.path);

        // Graticule
        const graticule = d3.geoGraticule();
        this.g.append('path')
            .datum(graticule)
            .attr('class', 'graticule')
            .attr('d', this.path);

        // Countries
        this.countries = this.g.append('g').attr('class', 'countries');

        this.countryPaths = this.countries.selectAll('.land')
            .data(this.data.features)
            .enter()
            .append('path')
            .attr('class', 'land')
            .attr('d', this.path)
            .attr('id', d => `map-country-${d.id}`)
            .on('click', (event, d) => {
                event.stopPropagation();
                this.onClick(d);
            });
    }

    setupZoom() {
        this.zoom = d3.zoom()
            .scaleExtent([0.5, 8])
            .on('zoom', (event) => {
                this.g.attr('transform', event.transform);
            });

        this.svg.call(this.zoom);
    }

    render() {
        this.g.selectAll('.sphere').attr('d', this.path);
        this.g.selectAll('.graticule').attr('d', this.path);
        this.g.selectAll('.land').attr('d', this.path);
    }

    setProjection(projName) {
        if (!this.projections[projName]) return;
        this.currentProjName = projName;
        const oldCenter = this.projection.rotate();

        this.projection = this.projections[projName]
            .scale(this.width / 6)
            .translate([this.width / 2, this.height / 2])
            .rotate(oldCenter);

        this.path.projection(this.projection);

        // Animate projection transition
        this.g.selectAll('.sphere').transition().duration(750).attr('d', this.path);
        this.g.selectAll('.graticule').transition().duration(750).attr('d', this.path);
        this.g.selectAll('.land').transition().duration(750).attr('d', this.path);
    }

    setRotate(rotation, scaleFactor = 1) {
        // Sync longitude only (X-axis) from Globe to keep Mercator rectangular
        this.projection.rotate([rotation[0], 0, 0]);
        // Apply zoom scale factor
        this.g.attr('transform', `scale(${scaleFactor})`);
        this.render();
    }

    highlightFeature(feature) {
        this.svg.selectAll('.land').classed('active', false);
        if (feature) {
            this.svg.select(`#map-country-${feature.id}`).classed('active', true);
        }
    }
}
