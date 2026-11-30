// Mapa das praças (Leaflet + OpenStreetMap). Carregado sob demanda: importe com React.lazy.
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { NIVEL, nivelAtencao, nota } from '../lib/format';

export type PontoPraca = {
  id: string; nome: string; bairro?: string | null; latitude: number | string; longitude: number | string;
  ocorrencias_abertas?: number | null; alertas_novos?: number | null; nota_media_seguranca?: number | string | null;
};

const RECIFE: L.LatLngTuple = [-8.0631, -34.8911];
const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export default function MapaPracas({ pracas, onSelect, tamanho = 'normal', plano = false, zoom }: {
  pracas: PontoPraca[]; onSelect?: (id: string) => void; tamanho?: 'normal' | 'pequeno'; plano?: boolean; zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const aoSelecionar = useRef(onSelect);
  useEffect(() => { aoSelecionar.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!ref.current) return;
    const mapa = L.map(ref.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    const pontos: L.LatLngTuple[] = [];
    for (const p of pracas) {
      const lat = Number(p.latitude), lng = Number(p.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      pontos.push([lat, lng]);
      const nivel = NIVEL[nivelAtencao(p)];
      const marcador = L.circleMarker([lat, lng], {
        radius: tamanho === 'pequeno' ? 10 : 9 + Math.min(p.ocorrencias_abertas ?? 0, 6),
        color: '#fff', weight: 2, fillColor: nivel.cor, fillOpacity: 0.92,
      }).addTo(mapa);
      marcador.bindTooltip(
        `<strong>${escapar(p.nome)}</strong>${p.bairro ? `${escapar(p.bairro)} · ` : ''}${nivel.rotulo}` +
        (p.ocorrencias_abertas != null ? `<br>${p.ocorrencias_abertas} abertas · ${p.alertas_novos ?? 0} alertas · nota ${nota(p.nota_media_seguranca)}` : ''),
        { className: 'map-tip', direction: 'top', offset: [0, -6] },
      );
      if (aoSelecionar.current) {
        marcador.on('click', () => aoSelecionar.current?.(p.id));
        (marcador.getElement() as SVGElement | undefined)?.style.setProperty('cursor', 'pointer');
      }
    }

    if (pontos.length === 1) mapa.setView(pontos[0], zoom ?? 16);
    else if (pontos.length > 1) mapa.fitBounds(L.latLngBounds(pontos), { padding: [36, 36], maxZoom: zoom ?? 15 });
    else mapa.setView(RECIFE, 13);

    // O contêiner pode mudar de tamanho depois da criação (layout, carregamento lazy, menu do celular):
    // sem recalcular, o Leaflet carrega os blocos para o tamanho errado e eles aparecem cinzas.
    const t = setTimeout(() => mapa.invalidateSize(), 50);
    const observador = new ResizeObserver(() => mapa.invalidateSize());
    observador.observe(ref.current);
    return () => { clearTimeout(t); observador.disconnect(); mapa.remove(); };
  }, [pracas, tamanho, zoom]);

  return <div ref={ref} className={`map${tamanho === 'pequeno' ? ' map-sm' : ''}${plano ? ' map-flat' : ''}`} role="region" aria-label="Mapa das praças" />;
}

