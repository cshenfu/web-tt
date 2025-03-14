<template>
    <div class="cesium-map-template">
        <div id="cesiumContainer"></div>
        <slot></slot>
    </div>
</template>
<script setup>
    import { onMounted, ref } from 'vue';
    import pointIcon from '../../assets/img/mapIcon/pointIcon.png';
    const emits = defineEmits(['getWeatherData', 'getCesiumMapScale']);
    Cesium.Ion.defaultAccessToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJmZGUyMWFkMC0yMjNhLTRhOGItYTkzZi1lNDczYTViZWMwNGIiLCJpZCI6MjM3Mjg3LCJpYXQiOjE3MjQ3NTEyMjh9.69ON-sVcu0zuQGUVjUAeZWKZ5zsaqCc1oBGW3Q-M08Q';
    let viewer;
    let dataSource;
    let token = '73d12bf9ba3a754d082c3187012ae118';
    // 服务域名
    let tdtUrl = 'https://t{s}.tianditu.gov.cn/';
    // 服务负载子域
    let subdomains = ['0', '1', '2', '3', '4', '5', '6', '7'];
    const lngLatPoint = ref();
    const roadKey = ref(false);
    const onInitMap = () => {
        // cesium 初始化
        viewer = new Cesium.Map('cesiumContainer', {
            shouldAnimate: true, //是否允许动画
            selectionIndicator: false,
            baseLayerPicker: false,
            fullscreenButton: false,
            geocoder: false,
            homeButton: false,
            infoBox: false,
            sceneModePicker: false,
            timeline: false,
            navigationHelpButton: false,
            navigationInstructionsInitiallyVisible: false,
            showRenderLoopErrors: false,
            shadows: false,
        });

        // 抗锯齿
        viewer.scene.fxaa = true;
        viewer.scene.postProcessStages.fxaa.enabled = false;
        // 水雾特效
        viewer.scene.globe.showGroundAtmosphere = true;
        // 设置最大俯仰角，[-90,0]区间内，默认为-30，单位弧度
        viewer.scene.screenSpaceCameraController.constrainedPitch = Cesium.Math.toRadians(-20);
        viewer.scene.screenSpaceCameraController.autoResetHeadingPitch = false;
        viewer.scene.screenSpaceCameraController.inertiaZoom = 0.5;
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = 50;
        viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000;
        viewer.scene.screenSpaceCameraController.zoomEventTypes = [
            Cesium.CameraEventType.RIGHT_DRAG,
            Cesium.CameraEventType.WHEEL,
            Cesium.CameraEventType.PINCH,
        ];
        viewer.scene.screenSpaceCameraController.tiltEventTypes = [
            Cesium.CameraEventType.MIDDLE_DRAG,
            Cesium.CameraEventType.PINCH,
            {
                eventType: Cesium.CameraEventType.LEFT_DRAG,
                modifier: Cesium.KeyboardEventModifier.CTRL,
            },
            {
                eventType: Cesium.CameraEventType.RIGHT_DRAG,
                modifier: Cesium.KeyboardEventModifier.CTRL,
            },
        ];
        // 取消默认的双击事件
        viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
            Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
        );

        add3DImagery();

        new Cesium.Credit(false);

        // 地图点击事件
        let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction(function (event) {
            var scene = viewer.scene;
            var pickRay = scene.camera.getPickRay(event.position); // event.position 是鼠标点击的屏幕位置
            var pickedPosition = scene.globe.pick(pickRay, scene);
            if (Cesium.defined(pickedPosition)) {
                var cartographic = Cesium.Cartographic.fromCartesian(pickedPosition);
                var longitude = Cesium.Math.toDegrees(cartographic.longitude);
                var latitude = Cesium.Math.toDegrees(cartographic.latitude);
                var height = cartographic.height;
                console.log(
                    'Longitude: ' + longitude + ', Latitude: ' + latitude + ', Height: ' + height,
                );
                flyToCenter({
                    x: longitude,
                    y: latitude,
                    z: 3000,
                });
                emits('toPostLngLat', {
                    lng: longitude,
                    lat: latitude,
                });
            }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        // 获取地图缩放比例
        const calculateScale = () => {
            let geodesic = new Cesium.EllipsoidGeodesic();
            let scene = viewer.scene;
            let width = scene.canvas.clientWidth;
            let height = scene.canvas.clientHeight;
            let left = scene.camera.getPickRay(new Cesium.Cartesian2(0, height / 2));
            let right = scene.camera.getPickRay(new Cesium.Cartesian2(width, height / 2));
            let globe = scene.globe;
            let leftPosition = globe.pick(left, scene);
            let rightPosition = globe.pick(right, scene);
            // console.log(left, right, globe, leftPosition, rightPosition);
            if (!leftPosition || !rightPosition) return; // 确保左右位置都有效
            let leftCartographic = globe.ellipsoid.cartesianToCartographic(leftPosition);
            let rightCartographic = globe.ellipsoid.cartesianToCartographic(rightPosition);
            geodesic.setEndPoints(leftCartographic, rightCartographic);
            // 根据屏幕左侧到右侧的地理距离测算resolution（使用地球弧长计算像素距离）
            let pixelDistance = geodesic.surfaceDistance; // 得到的距离单位是米
            let resolution = pixelDistance / width; // 计算每个像素的地理距离
            let scale = resolution * 96; // 96为DPI（每英寸点数）
            return scale;
        };

        // 地图比例尺绘制事件
        viewer.camera.changed.addEventListener((event) => {
            console.log('变化', event);
            const result = calculateScale() ? calculateScale() : '--km';
            if (result < 1000) {
                emits('updateCesiumMapScale', calculateScale().toFixed(2) + 'm');
            } else {
                emits(
                    'updateCesiumMapScale',
                    calculateScale() ? (calculateScale() / 1000).toFixed(2) + 'km' : '--km',
                );
            }
            console.log(result, lngLatPoint.value);
            if (result && result < 20000 && lngLatPoint.value) {
                roadGeoJsonLoad(getCurrentExtent());
            }
        });
    };
    const addImagery = () => {
        //天地图影像

        let imageURL1 =
            'http://t7.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
            token;
        let imageURL2 =
            'http://t7.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
            token;
        const tdtImageryProvider = new Cesium.UrlTemplateImageryProvider({
            url: imageURL1,
            credit: 'Tianditu',
        });
        const tdtImageryProvider2 = new Cesium.UrlTemplateImageryProvider({
            url: imageURL2,
            credit: 'Tianditu2',
        });
        viewer.imageryLayers.addImageryProvider(tdtImageryProvider);
        viewer.imageryLayers.addImageryProvider(tdtImageryProvider2);
    };
    const add3DImagery = () => {
        // 叠加影像服务
        var imgMap = new Cesium.UrlTemplateImageryProvider({
            url: tdtUrl + 'DataServer?T=img_w&x={x}&y={y}&l={z}&tk=' + token,
            subdomains: subdomains,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
            maximumLevel: 18,
        });
        viewer.imageryLayers.addImageryProvider(imgMap);

        // 叠加国界服务
        var iboMap = new Cesium.UrlTemplateImageryProvider({
            url: tdtUrl + 'DataServer?T=ibo_w&x={x}&y={y}&l={z}&tk=' + token,
            subdomains: subdomains,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
            maximumLevel: 10,
        });
        viewer.imageryLayers.addImageryProvider(iboMap);

        // 叠加地形服务
        var terrainUrls = new Array();

        for (var i = 0; i < subdomains.length; i++) {
            var url = tdtUrl.replace('{s}', subdomains[i]) + 'mapservice/swdx?T=elv_c&tk=' + token;
            terrainUrls.push(url);
        }

        var provider = new Cesium.GeoTerrainProvider({
            urls: terrainUrls,
        });

        viewer.terrainProvider = provider;

        // 将三维球定位到中国
        viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(103.84, 31.15, 17850000),
            orientation: {
                heading: Cesium.Math.toRadians(348.4202942851978),
                pitch: Cesium.Math.toRadians(-89.74026687972041),
                roll: Cesium.Math.toRadians(0),
            },
            complete: function callback() {
                // 定位完成之后的回调函数
            },
        });

        // 叠加三维地名服务
        var wtfs = new Cesium.GeoWTFS({
            viewer,
            //三维地名服务，使用wtfs服务
            subdomains: subdomains,
            metadata: {
                boundBox: {
                    minX: -180,
                    minY: -90,
                    maxX: 180,
                    maxY: 90,
                },
                minLevel: 1,
                maxLevel: 20,
            },
            depthTestOptimization: true,
            dTOElevation: 15000,
            dTOPitch: Cesium.Math.toRadians(-70),
            aotuCollide: true, //是否开启避让
            collisionPadding: [5, 10, 8, 5], //开启避让时，标注碰撞增加内边距，上、右、下、左
            serverFirstStyle: true, //服务端样式优先
            labelGraphics: {
                font: '28px sans-serif',
                fontSize: 28,
                fillColor: Cesium.Color.WHITE,
                scale: 0.5,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 2,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                showBackground: false,
                backgroundColor: Cesium.Color.RED,
                backgroundPadding: new Cesium.Cartesian2(10, 10),
                horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
                verticalOrigin: Cesium.VerticalOrigin.TOP,
                eyeOffset: Cesium.Cartesian3.ZERO,
                pixelOffset: new Cesium.Cartesian2(5, 5),
                disableDepthTestDistance: undefined,
            },
            billboardGraphics: {
                horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
                verticalOrigin: Cesium.VerticalOrigin.CENTER,
                eyeOffset: Cesium.Cartesian3.ZERO,
                pixelOffset: Cesium.Cartesian2.ZERO,
                alignedAxis: Cesium.Cartesian3.ZERO,
                color: Cesium.Color.WHITE,
                rotation: 0,
                scale: 1,
                width: 18,
                height: 18,
                disableDepthTestDistance: undefined,
            },
        });

        //三维地名服务，使用wtfs服务
        wtfs.getTileUrl = function () {
            return tdtUrl + 'mapservice/GetTiles?lxys={z},{x},{y}&VERSION=1.0.0&tk=' + token;
        };

        // 三维图标服务
        wtfs.getIcoUrl = function () {
            return tdtUrl + 'mapservice/GetIcon?id={id}&tk=' + token;
        };

        wtfs.initTDT([
            { x: 6, y: 1, level: 2, boundBox: { minX: 90, minY: 0, maxX: 135, maxY: 45 } },
            { x: 7, y: 1, level: 2, boundBox: { minX: 135, minY: 0, maxX: 180, maxY: 45 } },
            { x: 6, y: 0, level: 2, boundBox: { minX: 90, minY: 45, maxX: 135, maxY: 90 } },
            { x: 7, y: 0, level: 2, boundBox: { minX: 135, minY: 45, maxX: 180, maxY: 90 } },
            { x: 5, y: 1, level: 2, boundBox: { minX: 45, minY: 0, maxX: 90, maxY: 45 } },
            { x: 4, y: 1, level: 2, boundBox: { minX: 0, minY: 0, maxX: 45, maxY: 45 } },
            { x: 5, y: 0, level: 2, boundBox: { minX: 45, minY: 45, maxX: 90, maxY: 90 } },
            { x: 4, y: 0, level: 2, boundBox: { minX: 0, minY: 45, maxX: 45, maxY: 90 } },
            { x: 6, y: 2, level: 2, boundBox: { minX: 90, minY: -45, maxX: 135, maxY: 0 } },
            { x: 6, y: 3, level: 2, boundBox: { minX: 90, minY: -90, maxX: 135, maxY: -45 } },
            { x: 7, y: 2, level: 2, boundBox: { minX: 135, minY: -45, maxX: 180, maxY: 0 } },
            { x: 5, y: 2, level: 2, boundBox: { minX: 45, minY: -45, maxX: 90, maxY: 0 } },
            { x: 4, y: 2, level: 2, boundBox: { minX: 0, minY: -45, maxX: 45, maxY: 0 } },
            { x: 3, y: 1, level: 2, boundBox: { minX: -45, minY: 0, maxX: 0, maxY: 45 } },
            { x: 3, y: 0, level: 2, boundBox: { minX: -45, minY: 45, maxX: 0, maxY: 90 } },
            { x: 2, y: 0, level: 2, boundBox: { minX: -90, minY: 45, maxX: -45, maxY: 90 } },
            { x: 0, y: 1, level: 2, boundBox: { minX: -180, minY: 0, maxX: -135, maxY: 45 } },
            { x: 1, y: 0, level: 2, boundBox: { minX: -135, minY: 45, maxX: -90, maxY: 90 } },
            { x: 0, y: 0, level: 2, boundBox: { minX: -180, minY: 45, maxX: -135, maxY: 90 } },
        ]);
    };
    const addPolygonData = (polygonData) => {
        console.log(polygonData, 'polygonData');
        viewer.entities.values.forEach((entity) => {
            console.log(entity, 'entity');
            if (entity.name == 'polygonData') {
                viewer.entities.remove(entity);
            }
        });
        viewer.entities.add({
            name: 'polygonData',
            polygon: {
                hierarchy: Cesium.Cartesian3.fromDegreesArray(polygonData),
                material: Cesium.Color.GREEN.withAlpha(0.5),
            },
        });
    };
    // 切换地图模式
    const changeMapMode = (index) => {
        if (index == 3) {
            // 切换成3D模式
            // console.log(viewer.imageryLayers);
            // if (tdtImageryProvider) {
            //     viewer.imageryLayers.remove(viewer.imageryLayers.get(2));
            //     viewer.imageryLayers.remove(viewer.imageryLayers.get(1));
            //     tdtImageryProvider = tdtImageryProvider2 = null;
            // }
            // add3DImagery()
            // viewer.imageryLayers.removeAll();
            // add3DImagery();
            // viewer.scene.morphTo3D(1);
            viewer.scene.mode = Cesium.SceneMode.SCENE3D;
            // viewer.scene.morphToColumbusView(true);
            // var ray = viewer.camera.getPickRay(event.position);
            // viewer.scene.globe.pick(ray, viewer.scene);
            if (dataSource) {
                viewer.zoomTo(dataSource);
            }
            // viewer.scene.globe.depthTestAgainstTerrain = true;
        } else if (index == 1) {
            // 切换成2D模式（卫星）
            // viewer.imageryLayers.removeAll();
            // addImagery();
            // viewer.scene.morphTo2D(true);
            console.log(viewer.imageryLayers);
            viewer.scene.mode = Cesium.SceneMode.SCENE2D;
            if (dataSource) {
                viewer.zoomTo(dataSource);
            }
            // viewer.scene.globe.depthTestAgainstTerrain = false;
        } else if (index == 2) {
            viewer.camera.pickEllipsoid(event.position, viewer.scene.globe.ellipsoid);
            // 切换路况
            // addWFS();
            // addNewWFS();
            // onStartPimitive();
            // bigGeojson();
            // 初始加载
            // loadGeoJSONChunk();
            // });
        } else if (index == 0) {
            // 资源图谱热力图
        }
        flyToCenter();
    };
    // 添加地图点数据，并定位点数据中心
    const flyToCenter = (point) => {
        console.log(point);
        let defaultPoint = {
            x: 116.397477,
            y: 39.908692,
            z: 20000000,
        };
        if (point) {
            defaultPoint = point;
        }
        if (!lngLatPoint.value) {
            lngLatPoint.value = point;
        }
        const centerPoint = Cesium.Cartesian3.fromDegrees(
            defaultPoint.x,
            defaultPoint.y,
            defaultPoint.z,
        );

        if (point) {
            viewer.entities.values.forEach((entity) => {
                if (entity.billboard) {
                    viewer.entities.remove(entity);
                }
            });
            // console.log(centerPoint);
            viewer.entities.add({
                name: 'centerPointData',
                position: Cesium.Cartesian3.fromDegrees(point.x, point.y, 2000),
                billboard: {
                    image: pointIcon,
                    scale: 0.5,
                    heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                    horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
                    verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,
                    // scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5)
                },
                // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 2000),
            });

            // 如果路网按钮开着，需要加载视图内的路网数据
            roadKey.value && roadGeoJsonLoad(getCurrentExtent());
        }
        viewer.camera.flyTo({
            easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
            duration: 1,
            destination: new Cesium.Cartesian3(centerPoint.x, centerPoint.y, centerPoint.z),
            orientation: {
                heading: Cesium.Math.toRadians(0),
                pitch: Cesium.Math.toRadians(-90),
                roll: 0,
            },
        });
    };
    // 获取视图内的四角坐标经纬度
    const getCurrentExtent = () => {
        // 范围对象
        var extent = {};

        // 得到当前三维场景
        var scene = viewer.scene;

        // 得到当前三维场景的椭球体
        var ellipsoid = scene.globe.ellipsoid;
        var canvas = scene.canvas;

        // canvas左上角
        var car3_lt = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(0, 0), ellipsoid);

        // canvas右下角
        var car3_rb = viewer.camera.pickEllipsoid(
            new Cesium.Cartesian2(canvas.width, canvas.height),
            ellipsoid,
        );

        // 当canvas左上角和右下角全部在椭球体上
        if (car3_lt && car3_rb) {
            var carto_lt = ellipsoid.cartesianToCartographic(car3_lt);
            var carto_rb = ellipsoid.cartesianToCartographic(car3_rb);
            extent.xmin = Cesium.Math.toDegrees(carto_lt.longitude);
            extent.ymax = Cesium.Math.toDegrees(carto_lt.latitude);
            extent.xmax = Cesium.Math.toDegrees(carto_rb.longitude);
            extent.ymin = Cesium.Math.toDegrees(carto_rb.latitude);
        }

        // 当canvas左上角不在但右下角在椭球体上
        else if (!car3_lt && car3_rb) {
            var car3_lt2 = null;
            var yIndex = 0;
            do {
                // 这里每次10像素递加，一是10像素相差不大，二是为了提高程序运行效率
                yIndex <= canvas.height ? (yIndex += 10) : canvas.height;
                car3_lt2 = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(0, yIndex), ellipsoid);
            } while (!car3_lt2);
            var carto_lt2 = ellipsoid.cartesianToCartographic(car3_lt2);
            var carto_rb2 = ellipsoid.cartesianToCartographic(car3_rb);
            extent.xmin = Cesium.Math.toDegrees(carto_lt2.longitude);
            extent.ymax = Cesium.Math.toDegrees(carto_lt2.latitude);
            extent.xmax = Cesium.Math.toDegrees(carto_rb2.longitude);
            extent.ymin = Cesium.Math.toDegrees(carto_rb2.latitude);
        }

        // 获取高度
        extent.height = Math.ceil(viewer.camera.positionCartographic.height);
        console.log(extent);
        // return extent;
        return extent.ymin + ',' + extent.xmin + ',' + extent.ymax + ',' + extent.xmax;
    };
    const roadGeoJsonLoad = async (bbox) => {
        try {
            const response = await fetch(
                'http://gisserver.tianditu.gov.cn/TDTService/wfs?service=WFS&version=2.0.0&srsname=EPSG:4326&request=GetFeature&typename=LRDL&outputFormat=application/json&BBOX=' +
                    bbox,
            ); // 替换为你的GeoJSON文件路径
            const geoJsonData = await response.json();
            console.log(geoJsonData);
            dataSource = await Cesium.GeoJsonDataSource.load(geoJsonData, {
                clampToGround: true,
                stroke: Cesium.Color.YELLOW.withAlpha(0.7),
                fill: Cesium.Color.TRANSPARENT,
                strokeWidth: 2,
            });
            viewer.dataSources.add(dataSource);
        } catch (error) {
            console.error('加载GeoJSON数据失败:', error);
        }
    };
    defineExpose({
        changeMapMode,
        flyToCenter,
        addPolygonData,
        roadKey,
    });
    onMounted(() => {
        onInitMap();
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
