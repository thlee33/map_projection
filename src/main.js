import './style.css';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { Globe } from './globe.js';
import { Map2D } from './map.js';
import { calculateMetrics, formatNumber } from './calc.js';

// removed duplicate declarations

// Projection Info Dictionary
const projectionInfo = {
  'Mercator': {
    title: '메르카토르 (Mercator)',
    desc: '원통투영법으로 경선과 위선이 직각으로 교차합니다. 항해용으로 주로 사용됩니다.',
    pro: '각도와 방향이 형태 그대로 유지되어 방위각 측정이 매우 정확합니다.',
    con: '고위도로 갈수록 면적이 극도로 과장됩니다. (ex: 그린란드가 아프리카만해 보임)'
  },
  'Mollweide': {
    title: '몰바이데 (Mollweide)',
    desc: '타원형의 의원통투영법으로 지도 가장자리가 타원 형태를 띱니다.',
    pro: '세계 전체의 면적 비율이 정확하게 유지되는 정적도법입니다.',
    con: '가장자리로 갈수록 대륙의 형태가 심하게 찌그러집니다.'
  },
  'Bonne': {
    title: '본 (Bonne)',
    desc: '하트 모양(심장형)으로 그려지는 위원추투영법입니다.',
    pro: '중앙 경선과 표준 위선에서 면적과 형태 모두 정확합니다. 면적 비율이 보존됩니다.',
    con: '중앙 경선에서 멀어질수록, 특히 적도 부근과 가장자리에서 형태 왜곡이 심합니다.'
  },
  'Equirectangular': {
    title: '정거 원통 (Equirectangular)',
    desc: '가장 단순한 원통도법으로 경선과 위선이 일정한 간격의 격자를 만듭니다.',
    pro: '위도와 경도 좌표를 2D 평면에 1:1로 매핑하기가 가장 쉽습니다.',
    con: '면적과 형태, 각도 모두 보존되지 않으며 고위도로 갈수록 동서 방향 과장이 큽니다.'
  },
  'Orthographic': {
    title: '직교 투영 (Orthographic)',
    desc: '우주에서 지구를 바라본 모습 그대로 평면에 투영하는 원근법적 투영입니다.',
    pro: '우리가 눈으로 보는 구체의 입체적 형태와 가장 흡사하여 직관적입니다.',
    con: '지구의 반쪽(반구)만 보여줄 수 있으며 가장자리에서의 찌그러짐이 심합니다.'
  }
};

let globeView, map2dView;
let currentFeature = null;

// DOM Elements
const infoPanel = document.getElementById('info-panel');
const closeBtn = document.getElementById('close-info');
const projectionSelect = document.getElementById('projection-select');

// Projection info UI
const elProjTitle = document.getElementById('proj-title');
const elProjDesc = document.getElementById('proj-desc');
const elProjPro = document.getElementById('proj-pro');
const elProjCon = document.getElementById('proj-con');

const elCountryNames = document.querySelectorAll('.country-name-display');
const elTrueArea = document.getElementById('true-area');
const elProjArea = document.getElementById('projected-area');
const elDistortion = document.getElementById('area-distortion');
const elEwTrue = document.getElementById('ew-true');
const elEwDist = document.getElementById('ew-dist');
const elNsTrue = document.getElementById('ns-true');
const elNsDist = document.getElementById('ns-dist');

function updateProjectionInfo(projKey) {
  const info = projectionInfo[projKey] || projectionInfo['Mercator'];
  elProjTitle.textContent = info.title;
  elProjDesc.textContent = info.desc;
  elProjPro.textContent = info.pro;
  elProjCon.textContent = info.con;
}

async function init() {
  // 110m resolution TopoJSON for performance
  try {
    const response = await fetch('https://unpkg.com/world-atlas@2.0.2/countries-110m.json');
    const world = await response.json();

    // Add names to features
    const countriesObj = world.objects.countries;
    const data = topojson.feature(world, countriesObj);

    // Provide a simple mapping or just use id. (Since world-atlas 110m doesn't have names by default, we'd need to map them. 
    // Usually they use iso numerical codes as IDs. We will just use the ID if name isn't present).
    data.features.forEach(f => {
      f.properties = f.properties || {};
      f.properties.name = f.properties.name || `Country Code: ${f.id}`;
    });

    // Initialize Globe and Map
    globeView = new Globe('#globe-container', data, (rotation, scaleFactor) => {
      // Sync rotation from globe to map
      if (map2dView) map2dView.setRotate(rotation, scaleFactor);
      updateMetrics();
    }, handleCountryClick);

    map2dView = new Map2D('#map-container', data, handleCountryClick);

    // Initial Sync
    map2dView.setRotate(globeView.projection.rotate());
    updateProjectionInfo(map2dView.currentProjName);

  } catch (err) {
    console.error("Failed to load map data", err);
  }
}

function handleCountryClick(feature) {
  currentFeature = feature;
  globeView.highlightFeature(currentFeature);
  map2dView.highlightFeature(currentFeature);

  updateMetrics();
  infoPanel.classList.remove('hidden');
}

function updateMetrics() {
  if (!currentFeature || !map2dView) return;

  const metrics = calculateMetrics(currentFeature, map2dView.projection);

  elCountryNames.forEach(el => el.textContent = metrics.name);
  elTrueArea.textContent = `${formatNumber(metrics.trueArea)} km²`;
  elProjArea.textContent = `${formatNumber(metrics.projectedArea)} km²`;

  const distSign = metrics.distortion > 0 ? '+' : '';
  elDistortion.textContent = `(오차율: ${distSign}${formatNumber(metrics.distortion)}%)`;

  elEwTrue.textContent = `${formatNumber(metrics.trueEwDist)} km`;
  elEwDist.textContent = `${formatNumber(metrics.projEwDist)} km`;
  elNsTrue.textContent = `${formatNumber(metrics.trueNsDist)} km`;
  elNsDist.textContent = `${formatNumber(metrics.projNsDist)} km`;
}

// Event Listeners
projectionSelect.addEventListener('change', (e) => {
  if (map2dView) {
    map2dView.setProjection(e.target.value);
    updateProjectionInfo(e.target.value);
    updateMetrics(); // Recalculate metrics as projection changed
  }
});

closeBtn.addEventListener('click', () => {
  infoPanel.classList.add('hidden');
  currentFeature = null;
  if (globeView) globeView.highlightFeature(null);
  if (map2dView) map2dView.highlightFeature(null);
});

// Deselect on background click
document.body.addEventListener('click', (e) => {
  if (e.target.tagName === 'svg') {
    infoPanel.classList.add('hidden');
    currentFeature = null;
    if (globeView) globeView.highlightFeature(null);
    if (map2dView) map2dView.highlightFeature(null);
  }
});

// Start app
init();
