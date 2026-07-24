// src/ui/GameBoard.ts
import type { Feature } from '../data/features';
import { latLngToXY, xyToLatLng, MAP_VIEWBOX } from '../map/projection';
import { renderIsraelMap } from '../map/IsraelMap';
import type { Session } from '../engine/session';
import { currentFeature, recordPlacement, isSessionDone } from '../engine/session';
import type { ScoringResult } from '../engine/scoring';
import type { AgeTier } from '../data/tiers';

export interface GameBoardCallbacks {
  onPlacement: (feature: Feature, result: ScoringResult) => void;
  onSessionDone: () => void;
}

function createLabelMarker(
  svgEl: SVGSVGElement,
  point: { x: number; y: number },
  nameHe: string,
  modifierClass: string
): void {
  const svgNS = 'http://www.w3.org/2000/svg';
  const group = document.createElementNS(svgNS, 'g');
  group.setAttribute('class', `game-board__marker ${modifierClass}`);
  svgEl.appendChild(group);

  const dot = document.createElementNS(svgNS, 'circle');
  dot.setAttribute('cx', point.x.toFixed(2));
  dot.setAttribute('cy', point.y.toFixed(2));
  dot.setAttribute('r', '3');
  dot.setAttribute('class', 'game-board__marker-dot');
  group.appendChild(dot);

  const bubbleCenterY = point.y - 16;

  const text = document.createElementNS(svgNS, 'text');
  text.setAttribute('x', point.x.toFixed(2));
  text.setAttribute('y', bubbleCenterY.toFixed(2));
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('dominant-baseline', 'middle');
  text.setAttribute('class', 'game-board__marker-text');
  text.textContent = nameHe;
  group.appendChild(text);

  const textBBox = text.getBBox();
  const paddingX = 5;
  const paddingY = 3;

  const bubble = document.createElementNS(svgNS, 'rect');
  bubble.setAttribute('x', (textBBox.x - paddingX).toFixed(2));
  bubble.setAttribute('y', (textBBox.y - paddingY).toFixed(2));
  bubble.setAttribute('width', (textBBox.width + paddingX * 2).toFixed(2));
  bubble.setAttribute('height', (textBBox.height + paddingY * 2).toFixed(2));
  bubble.setAttribute('rx', '5');
  bubble.setAttribute('class', 'game-board__marker-bubble');
  group.insertBefore(bubble, text);

  const tailTopY = textBBox.y + textBBox.height + paddingY;
  const tailBottomY = point.y - 3;
  const tailHalfWidth = 3;
  const tail = document.createElementNS(svgNS, 'path');
  tail.setAttribute(
    'd',
    `M ${(point.x - tailHalfWidth).toFixed(2)} ${tailTopY.toFixed(2)} L ${point.x.toFixed(2)} ${tailBottomY.toFixed(2)} L ${(point.x + tailHalfWidth).toFixed(2)} ${tailTopY.toFixed(2)} Z`
  );
  tail.setAttribute('class', 'game-board__marker-tail');
  group.insertBefore(tail, text);
}

function drawPlacementMarker(
  svgEl: SVGSVGElement,
  feature: Feature,
  guessPoint: { x: number; y: number },
  result: ScoringResult
): void {
  const svgNS = 'http://www.w3.org/2000/svg';
  const truePoint = latLngToXY({ lat: feature.lat, lng: feature.lng });

  const connector = document.createElementNS(svgNS, 'line');
  connector.setAttribute('x1', truePoint.x.toFixed(2));
  connector.setAttribute('y1', truePoint.y.toFixed(2));
  connector.setAttribute('x2', guessPoint.x.toFixed(2));
  connector.setAttribute('y2', guessPoint.y.toFixed(2));
  connector.setAttribute('class', 'game-board__connector');
  svgEl.appendChild(connector);

  createLabelMarker(svgEl, truePoint, feature.nameHe, 'game-board__marker--true');

  const guessModifier = result.isCorrect
    ? 'game-board__marker--guess-correct'
    : 'game-board__marker--guess-incorrect';
  createLabelMarker(svgEl, guessPoint, feature.nameHe, guessModifier);
}

export function renderGameBoard(
  container: HTMLElement,
  session: Session,
  tier: AgeTier,
  callbacks: GameBoardCallbacks
): void {
  container.innerHTML = '';

  let cumulativeScore = 0;

  const boardEl = document.createElement('div');
  boardEl.className = 'game-board';

  const scoreEl = document.createElement('p');
  scoreEl.className = 'game-board__score';
  scoreEl.textContent = 'ניקוד: 0';
  boardEl.appendChild(scoreEl);

  const mapContainer = document.createElement('div');
  mapContainer.className = 'game-board__map';
  boardEl.appendChild(mapContainer);
  const svg = renderIsraelMap(mapContainer);

  const promptEl = document.createElement('p');
  promptEl.className = 'game-board__prompt';
  boardEl.appendChild(promptEl);

  const chipEl = document.createElement('div');
  chipEl.className = 'game-board__chip';
  chipEl.setAttribute('role', 'button');
  chipEl.setAttribute('tabindex', '0');
  boardEl.appendChild(chipEl);

  container.appendChild(boardEl);

  function showCurrentFeature(): void {
    const feature = currentFeature(session);
    if (!feature) {
      callbacks.onSessionDone();
      return;
    }
    promptEl.textContent = `גררו את "${feature.nameHe}" למקום הנכון על המפה`;
    chipEl.textContent = feature.nameHe;
    chipEl.style.transform = '';
    chipEl.classList.remove('game-board__chip--dragging');
  }

  function handleDrop(clientX: number, clientY: number): void {
    const feature = currentFeature(session);
    if (!feature) return;

    const rect = svg.getBoundingClientRect();

    // The SVG uses the default `xMidYMid meet` preserveAspectRatio, which
    // scales uniformly and letterboxes (centers with padding) whenever the
    // container's aspect ratio differs from the viewBox's. Compute the
    // actual rendered content box so containment checks and coordinate
    // conversion ignore the letterbox padding.
    const scale = Math.min(rect.width / MAP_VIEWBOX.width, rect.height / MAP_VIEWBOX.height);
    const contentWidth = MAP_VIEWBOX.width * scale;
    const contentHeight = MAP_VIEWBOX.height * scale;
    const offsetX = (rect.width - contentWidth) / 2;
    const offsetY = (rect.height - contentHeight) / 2;

    const contentLeft = rect.left + offsetX;
    const contentRight = contentLeft + contentWidth;
    const contentTop = rect.top + offsetY;
    const contentBottom = contentTop + contentHeight;

    const withinMap =
      clientX >= contentLeft && clientX <= contentRight && clientY >= contentTop && clientY <= contentBottom;
    if (!withinMap) return;

    const svgX = (clientX - rect.left - offsetX) / scale;
    const svgY = (clientY - rect.top - offsetY) / scale;
    const dropLatLng = xyToLatLng({ x: svgX, y: svgY });

    const result = recordPlacement(session, feature, dropLatLng, tier);
    drawPlacementMarker(svg, feature, { x: svgX, y: svgY }, result);
    cumulativeScore += result.points;
    scoreEl.textContent = `ניקוד: ${cumulativeScore}`;
    callbacks.onPlacement(feature, result);

    if (isSessionDone(session)) {
      callbacks.onSessionDone();
    } else {
      showCurrentFeature();
    }
  }

  let dragging = false;
  let originX = 0;
  let originY = 0;
  const DRAG_SCALE = 0.6;
  const DRAG_LIFT_PX = 50;

  chipEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    originX = e.clientX;
    originY = e.clientY;
    chipEl.setPointerCapture(e.pointerId);
    chipEl.classList.add('game-board__chip--dragging');
  });

  chipEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - originX;
    const dy = e.clientY - originY;
    chipEl.style.transform = `translate(${dx}px, ${dy - DRAG_LIFT_PX}px) scale(${DRAG_SCALE})`;
  });

  chipEl.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    chipEl.classList.remove('game-board__chip--dragging');
    handleDrop(e.clientX, e.clientY);
  });

  showCurrentFeature();
}
