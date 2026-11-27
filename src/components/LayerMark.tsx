import type { CSSProperties } from 'react';
import { layerById } from '../data/catalog';
import type { LayerId } from '../data/schema';

export function LayerMark({ id, luminous = false }: { id: LayerId; luminous?: boolean }) {
  const layer = layerById[id];
  return <span aria-hidden="true" className={'layer-mark shape-' + layer.shape} style={{ '--marker': luminous ? layer.color : layer.ink } as CSSProperties} />;
}
