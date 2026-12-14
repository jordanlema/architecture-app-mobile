import { StyleSheet, View } from 'react-native';
import WebView from 'react-native-webview';

import type { Coordinates } from '@/lib/location';
import { radius, spacing, useThemedStyles } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';
import {
  DEFAULT_PROJECT_MAP_CENTER,
  DEFAULT_PROJECT_MAP_ZOOM,
  OPENSTREETMAP_ATTRIBUTION,
  OPENSTREETMAP_TILE_URL,
  SELECTED_PROJECT_MAP_ZOOM,
} from '@/modules/projects/constants/project-location.constants';

const MAP_MAX_ZOOM = 19;
const MAP_HTML = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#map{height:100%;margin:0} .leaflet-control-attribution{font-size:10px}</style></head>
<body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const map=L.map('map').setView(__CENTER__,__ZOOM__);
L.tileLayer('${OPENSTREETMAP_TILE_URL}',{maxZoom:${MAP_MAX_ZOOM},attribution:'${OPENSTREETMAP_ATTRIBUTION}'}).addTo(map);
let marker=__MARKER__;
window.selectProjectPoint=(latitude,longitude)=>{const point=[latitude,longitude];if(marker){marker.setLatLng(point)}else{marker=L.marker(point).addTo(map)}map.setView(point,${SELECTED_PROJECT_MAP_ZOOM});window.ReactNativeWebView.postMessage(JSON.stringify({latitude,longitude}));};
map.on('click',event=>window.selectProjectPoint(event.latlng.lat,event.latlng.lng));
</script></body></html>`;

interface ProjectLocationMapProps {
  initialCoordinates: Coordinates | null;
  onMessage: (message: string) => void;
}

export function ProjectLocationMap({ initialCoordinates, onMessage }: ProjectLocationMapProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <WebView
        source={{ html: createMapHtml(initialCoordinates) }}
        onMessage={(event) => onMessage(event.nativeEvent.data)}
        style={styles.webView}
        userAgent="ARSIDEN-Mobile/1.0"
        cacheEnabled
        originWhitelist={['*']}
      />
    </View>
  );
}

function createMapHtml(coordinates: Coordinates | null): string {
  const center = coordinates ? [coordinates.latitude, coordinates.longitude] : [DEFAULT_PROJECT_MAP_CENTER.latitude, DEFAULT_PROJECT_MAP_CENTER.longitude];
  const point = coordinates ? `L.marker(${JSON.stringify(center)}).addTo(map)` : 'null';
  const zoom = coordinates ? String(SELECTED_PROJECT_MAP_ZOOM) : String(DEFAULT_PROJECT_MAP_ZOOM);
  return MAP_HTML.replace('__CENTER__', JSON.stringify(center)).replace('__ZOOM__', zoom).replace('__MARKER__', point);
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, marginHorizontal: spacing.md, overflow: 'hidden', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
    webView: { flex: 1, backgroundColor: colors.surface },
  });
}
