// src/map/IsraelMap.ts
import { latLngToXY, MAP_VIEWBOX } from './projection';
import { ISRAEL_BORDER } from '../data/israelBorder';

function borderToSvgPath(): string {
  const points = ISRAEL_BORDER.map(latLngToXY);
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

  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', borderToSvgPath());
  path.setAttribute('class', 'israel-map__border');
  svg.appendChild(path);

  container.innerHTML = '';
  container.appendChild(svg);
  return svg;
}
