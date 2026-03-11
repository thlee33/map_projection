import * as d3 from 'd3';

export function calculateMetrics(feature, projection) {
    // 실제 지구 반지름 (약 6371km)
    const radius = 6371;
    const earthTrueArea = 510072000; // km^2

    // 1. 실제 구면 면적 (Steradians -> km^2)
    // d3.geoArea는 steradians(스테라디안) 단위로 반환. 1 sr = R^2
    const trueAreaSr = d3.geoArea(feature);
    const trueAreaKm = trueAreaSr * radius * radius;

    // 2. 2D 투영 면적 (Pixels -> km^2 역산)
    // projection.scale() k는 라디안 당 픽셀 수를 의미
    // 1 픽셀 = (R / k) km. 따라서 1 픽셀^2 = (R / k)^2 km^2
    const pathGenerator = d3.geoPath(projection);
    const pixelArea = pathGenerator.area(feature);

    const k = projection.scale();
    const projectedAreaKm = pixelArea * Math.pow(radius / k, 2);

    // 3. 왜곡률 계산 (%)
    const distortion = ((projectedAreaKm - trueAreaKm) / trueAreaKm) * 100;

    // 4. 경계 상자(Bounding Box) 거리 계산 (투영 평면)
    const bounds = pathGenerator.bounds(feature);
    const pixelEW = Math.abs(bounds[1][0] - bounds[0][0]);
    const pixelNS = Math.abs(bounds[1][1] - bounds[0][1]);

    const projEWDistKm = pixelEW * (radius / k);
    const projNSDistKm = pixelNS * (radius / k);

    // 5. 실제 구면 상의 E-W, N-S 거리 계산 (Great Circle Distance)
    const sphereBounds = d3.geoBounds(feature); // [[left, bottom], [right, top]] in degrees
    const w = sphereBounds[0][0];
    const s = sphereBounds[0][1];
    const e = sphereBounds[1][0];
    const n = sphereBounds[1][1];
    const midLat = (s + n) / 2;
    const midLon = (w + e) / 2;

    // d3.geoDistance takes [lon, lat] in degrees and returns distance in radians
    const trueEwRads = d3.geoDistance([w, midLat], [e, midLat]);
    const trueNsRads = d3.geoDistance([midLon, s], [midLon, n]);

    const trueEWDistKm = trueEwRads * radius;
    const trueNSDistKm = trueNsRads * radius;

    return {
        name: feature.properties.name || 'Unknown',
        trueArea: trueAreaKm,
        projectedArea: projectedAreaKm,
        distortion: distortion,
        projEwDist: projEWDistKm,
        projNsDist: projNSDistKm,
        trueEwDist: trueEWDistKm,
        trueNsDist: trueNSDistKm
    };
}

export function formatNumber(num) {
    if (isNaN(num) || num === undefined || num === null) return '-';
    return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(num);
}
