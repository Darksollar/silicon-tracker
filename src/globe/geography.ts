import { geoGraticule10 } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import overviewUrl from 'world-atlas/countries-110m.json?url';
import detailUrl from 'world-atlas/countries-50m.json?url';
import type { FeatureCollection, MultiLineString } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';

export interface AtlasGeography {
  land: FeatureCollection;
  borders: MultiLineString;
}

const pending = new Map<string, Promise<AtlasGeography>>();

export function loadGeography(detailed = false) {
  const url = detailed ? detailUrl : overviewUrl;
  const existing = pending.get(url);
  if (existing) return existing;
  const request = fetch(url).then(async response => {
    if (!response.ok) throw new Error('Base geography failed to load');
    const atlas: Topology<{ land: GeometryCollection; countries: GeometryCollection }> = await response.json();
    return { land: feature(atlas, atlas.objects.land), borders: mesh(atlas, atlas.objects.countries, (a, b) => a !== b) };
  }).catch(error => {
    pending.delete(url);
    throw error;
  });
  pending.set(url, request);
  return request;
}

export const graticule = geoGraticule10();
