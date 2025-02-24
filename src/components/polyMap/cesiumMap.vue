<template>
    <div class="cesium-map-template">
        <div id="cesiumContainer"></div>
        <!-- <button style="position: fixed;top: 200px;left: 10px" @click="createPoly">点击绘制多边形</button>
        <button style="position: fixed;top: 230px;left: 10px" @click="editTB">编辑</button>
        <button style="position: fixed;top: 250px;left: 10px" @click="editTBExit">退出编辑</button>
        <button style="position: fixed;top: 270px;left: 10px" @click="getPoly">获取所有实例</button>
        <button style="position: fixed;top: 290px;left: 10px" @click="deletePoly">删除选中实例</button>
        <button style="position: fixed;top: 310px;left: 10px" @click="showClip">显示裁剪实例效果</button> -->
    </div>
</template>
<script setup>
    import { onMounted, onUnmounted, ref } from 'vue';
    import {shpData} from '@/assets/js/shpData.js';
    import DrawTools from '@/assets/js/drawTool.js';
    const drawTools = new DrawTools();
    var viewer;
    var polygon;
    const formatGeoJsons = ref([]);
    // import { mapDestroy, mapInit } from '@/cesium/map.init.js';
    const mapInit = () => {
        Cesium.Ion.defaultAccessToken =
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJmZGUyMWFkMC0yMjNhLTRhOGItYTkzZi1lNDczYTViZWMwNGIiLCJpZCI6MjM3Mjg3LCJpYXQiOjE3MjQ3NTEyMjh9.69ON-sVcu0zuQGUVjUAeZWKZ5zsaqCc1oBGW3Q-M08Q';
        // let [tiandiVecModel, tiandiImgModel] = getProviderViewModels();
        //天地图影像
        const tdKey = 'b04c9f3d78771f84c625eabc5b458c28';
        let imageURL1 =
            'http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
            tdKey;
        let imageURL2 =
            'http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
            tdKey;
        viewer = new Cesium.Viewer('cesiumContainer', {
            animation: false,
            timeline: false,
            vrButton: false,
            infoBox: false,
            baseLayerPicker: false,
            selectionIndicator: false,
            navigationHelpButton: false,
            geocoder: false,
            sceneMode: Cesium.SceneMode.SCENE2D,
            mapMode2D: Cesium.MapMode2D.ROTATE,
            // imageryProviderViewModels: [tiandiImgModel]
        });
        var tdtImageryProvider = new Cesium.UrlTemplateImageryProvider({
            url: imageURL1,
            subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
            maximumLevel: 18,
            minimumLevel: 1,
            credit: 'Tianditu'
        });
        var tdtImageryProvider2 = new Cesium.UrlTemplateImageryProvider({
            url: imageURL2,
            subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
            maximumLevel: 18,
            minimumLevel: 1,
            credit: 'Tianditu'
        });
        viewer.imageryLayers.add(new Cesium.ImageryLayer(tdtImageryProvider));
        viewer.imageryLayers.add(new Cesium.ImageryLayer(tdtImageryProvider2));
        viewer.scene.debugShowFramesPerSecond = true;
        viewer.resolutionScale = 0.9;

        var geojson = {
            type: 'FeatureCollection',
            features: [],
        };
        geojson = shpData;
        // console.log(geojson);
        // 加载geojson数据
        var promise = Cesium.GeoJsonDataSource.load(geojson, {
            clampToGround: true, //贴地
            fill: Cesium.Color.YELLOW.withAlpha(0.5),
            stroke: Cesium.Color.YELLOW.withAlpha(0.9),
            strokeWidth: 4,
        });
        // 加载kmz数据(线)
        var promiseKMZLine = Cesium.KmlDataSource.load("https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/kmlkmz/line.kmz", {
            camera: viewer.scene.camera,
            canvas: viewer.scene.canvas,
            screenOverlayContainer: viewer.container,
            clampToGround: true, // 默认贴地
        })
        // 加载kmz数据(点)
        var promiseKMLPoint = Cesium.KmlDataSource.load("https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/kmlkmz/point.kml", {
            camera: viewer.scene.camera,
            canvas: viewer.scene.canvas,
            screenOverlayContainer: viewer.container,
            clampToGround: true, // 默认贴地
        })
        // kml数据
        var promiseKMLData = Cesium.KmlDataSource.load("https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/%E5%9D%90%E6%A0%87%E5%AE%9A%E4%BD%8D%E7%BB%93%E6%9E%9C1.kml", {
            camera: viewer.scene.camera,
            canvas: viewer.scene.canvas,
            screenOverlayContainer: viewer.container,
            clampToGround: true, // 默认贴地
        })
        // promise.then(function (dataSource) {
        //     console.log(dataSource.entities.values, '+++++');
        //     viewer.dataSources.add(dataSource);
        //     const footprint = dataSource.entities.values.find(entity => {
        //         Cesium.defined(entity.polygon)
        //     })
        //     console.log(footprint);
        // });
        promiseKMZLine.then(function (dataSource) {
            // console.log('promiseKMZLine', dataSource);
            viewer.dataSources.add(dataSource);
            var entities = dataSource.entities.values;
            for (let index = 0; index < entities.length; index++) {
                const element = entities[index];
                // console.log(element.polyline.positions._value);
                const positionsData = element.polyline.positions._value;
                for (let i = 0; i < positionsData.length; i++) {
                    var position = positionsData[i];
                    // console.log(position, '每一个点');
                    var cartographic = Cesium.Cartographic.fromCartesian(position);
                    // console.log(cartographic, '每一个');
                    var longitude = Cesium.Math.toDegrees(cartographic.longitude);
                    var latitude = Cesium.Math.toDegrees(cartographic.latitude);
                    var height = cartographic.height;
                    // console.log(longitude, latitude, height);
                    // const custom = Cesium.Cartographic.fromCartesian({
                    //     x: -493267.833725,
                    //     y: 3782957.586675,
                    //     z: 4057493.1864657034
                    // });
                    // console.log(custom, '解析出来的');
                    // console.log(Cesium.Math.toDegrees(custom.longitude), '解析出来的经度');
                }
                // console.log(positionsData, '处理完的地理数据');
                element.polyline.material = Cesium.Color.RED;
                element.polyline.show = true;
                element.polyline.width = 4;
                // element.polyline.material = new Cesium.PolylineGlowMaterialProperty({
                //     // glowPower: 0.5,
                //     color: Cesium.Color.BLUE,
                // });
            }
        });
        promiseKMLPoint.then(function (dataSource) {
            // console.log('kmlPoint', dataSource);
            viewer.dataSources.add(dataSource);
            // var entity = dataSource.entities.values;
            // for (var i = 0; i < entity.length; i++) {
            //     var position = entity[i].position._value;
            //     var cartographic = Cesium.Cartographic.fromCartesian(position);
            //     var longitude = Cesium.Math.toDegrees(cartographic.longitude);
            //     var latitude = Cesium.Math.toDegrees(cartographic.latitude);
            //     var height = cartographic.height;
            //     console.log(longitude, latitude, height);
            // }
        });
        // promiseKMLData.then(function (dataSource) {
        //     console.log('kmlData', dataSource);
        //     viewer.dataSources.add(dataSource);
        //     var entity = dataSource.entities.values;
        //     for (var i = 0; i < entity.length; i++) {
        //         // var position = entity[i].position._value;
        //         var position = entity[i]._children._value;
        //         var cartographic = Cesium.Cartographic.fromCartesian(position);
        //         var longitude = Cesium.Math.toDegrees(cartographic.longitude);
        //         var latitude = Cesium.Math.toDegrees(cartographic.latitude);
        //         var height = cartographic.height;
        //         console.log(longitude, latitude, height, 'KML文件解析出来的坐标');
        //     }
        // })
        // viewer.flyTo(promiseKMLPoint);
    };
    // 画多边形
    const createPoly = () => {
        var polygonHierarchy = new Cesium.PolygonHierarchy(
            Cesium.Cartesian3.fromDegreesArray([
            115.034777, 41.127521,
            115.068553, 41.135626,
            115.124525, 41.194299,
            115.071256, 41.221514,
            115.026479, 41.133311
            ])
        );
        console.log(polygonHierarchy, '-----');
        // 创建多边形实体
        polygon = viewer.entities.add({
            name: 'blue,clippolygon',
            polygon: {
                // hierarchy: polygonHierarchy,
                hierarchy: {
                    positions: Cesium.Cartesian3.fromDegreesArray([
                        115.034777, 41.127521,
                        115.068553, 41.135626,
                        115.124525, 41.194299,
                        115.071256, 41.221514,
                        115.026479, 41.133311
                    ]),
                    holes: [
                        {
                            positions: Cesium.Cartesian3.fromDegreesArray([
                                115.034777, 41.127521,
                                115.068553, 41.135626,
                                115.124525, 41.194299,
                                115.071256, 41.221514,
                            ])
                        }
                    ]
                },
                material: Cesium.Color.RED.withAlpha(0.5),
                outline: false,
                height: 0,
                outlineColor: Cesium.Color.BLACK,
            },
            
        });
        // 创建点
        var point = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(115.034777, 41.127521, 10),
            point: {
                color: Cesium.Color.YELLOW,
                pixelSize: 10,
                outlineColor: Cesium.Color.GREEN,
                disableDepthTestDistance: Number.POSITIVE_INFINITY
            }
        })
        viewer.zoomTo(polygon);
        createEllipse();
    }
    // 画圆
    const createEllipse = () => {
        let graphical = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(115.034777, 41.127521),
            ellipse: {
                semiMinorAxis: 250,
                semiMajorAxis: 250,
                outline: true,
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 4,
                stRotation: Cesium.Math.toRadians(90)
            }
        })
    }
    // 编辑
    const editTB = () => {
        console.log(viewer);
        drawTools.init(viewer);
        // drawTools.createEditPoints(viewer); // 开始绘制
    }
    // 退出编辑
    const editTBExit = () => {
        // drawTools.destory(); // 结束绘制状态
    }
    // 获取所有实例
    const getPoly = () => {
        drawTools.getPoly();
    }
    // 删除实例
    const deletePoly = () => {
        drawTools.deleDemoEntityById();
    }
    // 显示裁剪实例效果
    const showClip = () => {
        const dataSource = [
          -82.0, 40.8, 0, -83.0, 36.5, 0, -76.0, 35.6, 0, -73.5, 43.6, 0,
        ];
        const clipData = [
          [-81.0, 40.0, 0, -81.0, 38.2, 0, -79.0, 38.2, 0, -78.0, 40.8, 0],
          [-77.5, 36.7, 0, -78.5, 37.0, 0, -76.5, 39.6, 0],
        ]
        drawTools.clipArea(dataSource, clipData);
    }

    onMounted(() => {
        mapInit();
    });
    onUnmounted(() => {
        // mapDestroy();
    });
</script>
<style lang="scss" scoped>
    .cesium-map-template {
        position: relative;
        height: 100%;
        background: gray;
        #cesiumContainer {
            width: 100%;
            height: 100%;
        }
    }
    :deep(.cesium-viewer-bottom) {
        display: none;
    }
</style>
