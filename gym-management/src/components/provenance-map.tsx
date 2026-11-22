import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';

export type ProvenancePoint = {
  label: string;
  position: [number, number];
  value: number;
};

const HEAT_COLORS = ['#fed976', '#fd8d3c', '#e31a1c', '#800026'];

const DEFAULT_CENTER: [number, number] = [45.6, 9.6];

export function ProvenanceMap({ points }: { points: ProvenancePoint[] }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const overlay = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!container.current) return;

    const instance = L.map(container.current).setView(DEFAULT_CENTER, 9);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(instance);

    instance.createPane('heat').style.filter = 'blur(12px)';
    instance.getPane('heat')?.style.setProperty('z-index', '350');

    map.current = instance;
    overlay.current = L.layerGroup().addTo(instance);

    return () => {
      instance.remove();
      map.current = null;
      overlay.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    const layers = overlay.current;
    if (!instance || !layers) return;

    layers.clearLayers();
    if (points.length === 0) return;

    const max = Math.max(...points.map(({ value }) => value));
    const heatRenderer = L.svg({ pane: 'heat' });

    for (const { label, position, value } of points) {
      const intensity = Math.log(value + 1) / Math.log(max + 1);
      const color =
        HEAT_COLORS[
          Math.min(
            HEAT_COLORS.length - 1,
            Math.floor(intensity * HEAT_COLORS.length),
          )
        ];

      L.circleMarker(position, {
        renderer: heatRenderer,
        pane: 'heat',
        radius: 14 + intensity * 26,
        stroke: false,
        fillColor: color,
        fillOpacity: 0.4 + intensity * 0.35,
        interactive: false,
      }).addTo(layers);

      L.circleMarker(position, {
        radius: 5,
        weight: 1,
        color: '#ffffff',
        fillColor: '#800026',
        fillOpacity: 0.9,
      })
        .bindTooltip(`${label}: ${value}`)
        .addTo(layers);
    }

    instance.fitBounds(L.latLngBounds(points.map(({ position }) => position)), {
      padding: [40, 40],
      maxZoom: 12,
    });
  }, [points]);

  return (
    <div ref={container} className="min-h-[420px] w-full flex-1 rounded-lg" />
  );
}
