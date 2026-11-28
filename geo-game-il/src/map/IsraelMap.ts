// src/map/IsraelMap.ts
import { latLngToXY, MAP_VIEWBOX } from './projection';
import type { LatLng } from './projection';
import { ISRAEL_BORDER, GAZA_STRIP, WEST_BANK, DEAD_SEA, SEA_OF_GALILEE } from '../data/israelBorder';

function polygonToSvgPath(polygon: LatLng[]): string {
  const points = polygon.map(latLngToXY);
  const [first, ...rest] = points;
  const segments = rest.map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  return `M ${first.x.toFixed(2)} ${first.y.toFixed(2)} ${segments} Z`;
}

export function renderIsraelMap(container: HTMLElement): SVGSVGElement {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`);
  svg.setAttribute('class', 'israel-map');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'מפה שקטה של ישראל');

  const borderPath = document.createElementNS(svgNS, 'path');
  borderPath.setAttribute('d', polygonToSvgPath(ISRAEL_BORDER));
  borderPath.setAttribute('class', 'israel-map__border');
  svg.appendChild(borderPath);

  const gazaPath = document.createElementNS(svgNS, 'path');
  gazaPath.setAttribute('d', polygonToSvgPath(GAZA_STRIP));
  gazaPath.setAttribute('class', 'israel-map__territory');
  svg.appendChild(gazaPath);

  const westBankPath = document.createElementNS(svgNS, 'path');
  westBankPath.setAttribute('d', polygonToSvgPath(WEST_BANK));
  westBankPath.setAttribute('class', 'israel-map__territory');
  svg.appendChild(westBankPath);

  const deadSeaPath = document.createElementNS(svgNS, 'path');
  deadSeaPath.setAttribute('d', polygonToSvgPath(DEAD_SEA));
  deadSeaPath.setAttribute('class', 'israel-map__lake');
  svg.appendChild(deadSeaPath);

  const galileePath = document.createElementNS(svgNS, 'path');
  galileePath.setAttribute('d', polygonToSvgPath(SEA_OF_GALILEE));
  galileePath.setAttribute('class', 'israel-map__lake');
  svg.appendChild(galileePath);

  container.innerHTML = '';
  container.appendChild(svg);
  return svg;
}
