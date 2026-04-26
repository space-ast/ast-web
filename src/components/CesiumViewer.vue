<template>
  <div class="center-panel">
    <div id="cesiumContainer" ref="cesiumContainer"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const cesiumContainer = ref(null)
let viewer = null

onMounted(() => {
  // 初始化Cesium
  viewer = new Cesium.Viewer('cesiumContainer', {
    terrainProvider: new Cesium.EllipsoidTerrainProvider({}),
    imageryProvider: new Cesium.UrlTemplateImageryProvider({
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      credit: '© OpenStreetMap contributors'
    }),
    baseLayerPicker: true,
    imageryProviderViewModels: [
      new Cesium.ProviderViewModel({
        name: 'OpenStreetMap',
        iconUrl: Cesium.buildModuleUrl('Widgets/Images/ImageryProviders/openStreetMap.png'),
        tooltip: 'OpenStreetMap (OSM)',
        creationFunction: function() {
          return new Cesium.UrlTemplateImageryProvider({
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            credit: '© OpenStreetMap contributors'
          });
        }
      }),
      new Cesium.ProviderViewModel({
        name: 'Satellite',
        iconUrl: Cesium.buildModuleUrl('Widgets/Images/ImageryProviders/bingAerial.png'),
        tooltip: 'Bing Maps Aerial',
        creationFunction: function() {
          return new Cesium.BingMapsImageryProvider({
            url: 'https://dev.virtualearth.net',
            key: 'At5oU7M-QjR9Yl526B3t-6h1zNq9C6hVh6h7h8h9h0',
            mapStyle: Cesium.BingMapsStyle.AERIAL
          });
        }
      })
    ]
  })
  
  // 添加一些示例卫星
  const satellite1 = viewer.entities.add({
    name: '遥感卫星-01',
    position: Cesium.Cartesian3.fromDegrees(116.4, 39.9, 500000),
    point: {
      pixelSize: 10,
      color: Cesium.Color.RED
    },
    label: {
      text: '遥感卫星-01',
      font: '14px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      verticalOrigin: Cesium.VerticalOrigin.TOP,
      pixelOffset: new Cesium.Cartesian2(0, 15)
    }
  })
  
  const satellite2 = viewer.entities.add({
    name: '通信卫星-01',
    position: Cesium.Cartesian3.fromDegrees(120.0, 30.0, 35786000),
    point: {
      pixelSize: 10,
      color: Cesium.Color.BLUE
    },
    label: {
      text: '通信卫星-01',
      font: '14px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      verticalOrigin: Cesium.VerticalOrigin.TOP,
      pixelOffset: new Cesium.Cartesian2(0, 15)
    }
  })
  
  // 定位到卫星
  viewer.zoomTo(satellite1)
})

onUnmounted(() => {
  if (viewer) {
    viewer.destroy()
  }
})
</script>

<style scoped>
.center-panel {
  flex: 1;
  position: relative;
  overflow: hidden;
  height: 100%;
}

#cesiumContainer {
  width: 100%;
  height: 100%;
}
</style>