// src/ui/GameBoard.ts
import type { Feature } from '../data/features';
import { xyToLatLng, MAP_VIEWBOX } from '../map/projection';
import { renderIsraelMap } from '../map/IsraelMap';
import type { Session } from '../engine/session';
import { currentFeature, recordPlacement, isSessionDone } from '../engine/session';
import type { ScoringResult } from '../engine/scoring';
import type { AgeTier } from '../data/tiers';

export interface GameBoardCallbacks {
  onPlacement: (feature: Feature, result: ScoringResult) => void;
  onSessionDone: () => void;
}

export function renderGameBoard(
  container: HTMLElement,
  session: Session,
  tier: AgeTier,
  callbacks: GameBoardCallbacks
): void {
  container.innerHTML = '';

  const boardEl = document.createElement('div');
  boardEl.className = 'game-board';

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

  chipEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    originX = e.clientX;
    originY = e.clientY;
    chipEl.setPointerCapture(e.pointerId);
  });

  chipEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - originX;
    const dy = e.clientY - originY;
    chipEl.style.transform = `translate(${dx}px, ${dy}px)`;
  });

  chipEl.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    handleDrop(e.clientX, e.clientY);
  });

  showCurrentFeature();
}
