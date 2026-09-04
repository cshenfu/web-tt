<template>
    <div class="cesium-map-template">
        <!-- <div id="aaa" style="color: white;position: absolute;top: 200px;left: 40px;z-index: 9999;background:red">
            <span v-for="item in layerManager.layers">{{ item.name }}</span>
        </div>  -->
        <div id="layerControls"></div>

        <div id="cesiumContainer"></div>
        <slot></slot>
    </div>
</template>
<script setup>
    import { onMounted, ref, watch } from 'vue';
    import pointIcon from '../../assets/img/mapIcon/pointIcon.png';
    import { tdKey, tdKeyList } from '../../assets/js/static';
    import { message } from 'ant-design-vue';
    import isInChina from '@/utils/checkPointInChinaMainland';
    const emits = defineEmits(['getWeatherData', 'getCesiumMapScale']);
    const props = defineProps({
        roadKey: {
            type: Boolean,
            default: false,
        },
        resourceMapKey: {
            type: Boolean,
            default: false,
        },
        terrainMapKey: {
            type: Boolean,
            default: false,
        },
        ghiMapKey: {
            type: Boolean,
            default: false,
        },
    });
    Cesium.Ion.defaultAccessToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJmZGUyMWFkMC0yMjNhLTRhOGItYTkzZi1lNDczYTViZWMwNGIiLCJpZCI6MjM3Mjg3LCJpYXQiOjE3MjQ3NTEyMjh9.69ON-sVcu0zuQGUVjUAeZWKZ5zsaqCc1oBGW3Q-M08Q';
    let viewer;
    let dataSource;
    let token = tdKeyList[Math.floor(Math.random() * tdKeyList.length)];
    // 服务域名
    let tdtUrl = 'https://t{s}.tianditu.gov.cn/';
    // 服务负载子域
    let subdomains = ['0', '1', '2', '3', '4', '5', '6', '7'];
    const lngLatPoint = ref();
    let roadKey, resourceMapKey, roadProvide, terrainMap, resourceProvide, terrainMapKey;

    const tempEntities = ref([]);
    const floatingPoint = ref();
    const activeShape = ref();
    const pointNum = ref(0);

    const isDraw = ref(false);

    // 获取屏幕四个角点坐标
    const getScreenCoordinateLonAndLat = (viewer) => {
        if (!viewer || !viewer.scene) {
            return null;
        }

        try {
            // 方法1：使用 computeViewRectangle 获取视图矩形
            const rectangle = viewer.camera.computeViewRectangle();

            if (rectangle) {
                const result = {
                    // 转换为度数
                    west: Cesium.Math.toDegrees(rectangle.west), // 西经（左边界）
                    east: Cesium.Math.toDegrees(rectangle.east), // 东经（右边界）
                    south: Cesium.Math.toDegrees(rectangle.south), // 南纬（下边界）
                    north: Cesium.Math.toDegrees(rectangle.north), // 北纬（上边界）

                    // 四个角的坐标
                    corners: {
                        leftTop: {
                            longitude: Cesium.Math.toDegrees(rectangle.west),
                            latitude: Cesium.Math.toDegrees(rectangle.north),
                        },
                        rightTop: {
                            longitude: Cesium.Math.toDegrees(rectangle.east),
                            latitude: Cesium.Math.toDegrees(rectangle.north),
                        },
                        leftBottom: {
                            longitude: Cesium.Math.toDegrees(rectangle.west),
                            latitude: Cesium.Math.toDegrees(rectangle.south),
                        },
                        rightBottom: {
                            longitude: Cesium.Math.toDegrees(rectangle.east),
                            latitude: Cesium.Math.toDegrees(rectangle.south),
                        },
                    },
                };

                // console.log('屏幕四个角的经纬度:', result);
                return result;
            }

            // 方法2：如果方法1失败，使用屏幕坐标转换
            const canvas = viewer.scene.canvas;
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;

            // 定义四个角的屏幕坐标
            const corners = [
                new Cesium.Cartesian2(0, 0), // 左上角
                new Cesium.Cartesian2(width, 0), // 右上角
                new Cesium.Cartesian2(0, height), // 左下角
                new Cesium.Cartesian2(width, height), // 右下角
            ];

            const cornerPositions = corners.map((corner, index) => {
                // 使用射线拾取地球表面位置
                const ray = viewer.camera.getPickRay(corner);
                const position = viewer.scene.globe.pick(ray, viewer.scene);

                if (position) {
                    const cartographic = Cesium.Cartographic.fromCartesian(position);
                    return {
                        longitude: Cesium.Math.toDegrees(cartographic.longitude),
                        latitude: Cesium.Math.toDegrees(cartographic.latitude),
                        height: cartographic.height,
                    };
                }
                return null;
            });

            // 过滤掉无效的位置
            const validPositions = cornerPositions.filter((pos) => pos !== null);

            if (validPositions.length >= 2) {
                const lons = validPositions.map((pos) => pos.longitude);
                const lats = validPositions.map((pos) => pos.latitude);

                const result = {
                    west: Math.min(...lons),
                    east: Math.max(...lons),
                    south: Math.min(...lats),
                    north: Math.max(...lats),
                    corners: {
                        leftTop: cornerPositions[0],
                        rightTop: cornerPositions[1],
                        leftBottom: cornerPositions[2],
                        rightBottom: cornerPositions[3],
                    },
                };

                // console.log('屏幕四个角的经纬度（备用方法）:', result);
                return result.corners;
            }
        } catch (error) {
            console.error('获取屏幕坐标时出错:', error);
        }

        return null;
    };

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
            maximumZoomDistance: 10000,
            minimumZoomDistance: 5000,
        });
        // viewer.scene.mode = Cesium.SceneMode.SCENE2D;

        // 抗锯齿
        viewer.scene.fxaa = true;
        viewer.scene.postProcessStages.fxaa.enabled = false;
        // 水雾特效
        viewer.scene.globe.showGroundAtmosphere = false;
        // 设置最大俯仰角，[-90,0]区间内，默认为-30，单位弧度
        viewer.scene.screenSpaceCameraController.constrainedPitch = Cesium.Math.toRadians(-20);
        viewer.scene.screenSpaceCameraController.autoResetHeadingPitch = false;
        viewer.scene.screenSpaceCameraController.inertiaZoom = 0.5;
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = 100000;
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

        // 约束相机视角
        viewer.camera.constrainedAxis = Cesium.Cartesian3.UNIT_Z;
        // viewer.camera.setMinimumPickingLevel(Cesium.SceneTransforms.wgs84ToWindowCoordinates(viewer.scene, new Cesium.Cartesian3(0, 0, 0)).z); // 设置最小拾取级别，避免穿透地面

        add3DImagery();

        new Cesium.Credit(false);

        // 安全飞行参数配置
        const FLY_OPTIONS = {
            MIN_HEIGHT: 1000, // 最低观察高度（米）
            PITCH_ANGLE: -90, // 俯视角（度）
            DURATION: 2.5, // 飞行时间（秒）
        };
        // 获取安全坐标（核心）
        const getSafePosition = async (screenPos) => {
            try {
                // 步骤1：获取精确地形坐标
                const terrainPos = await getTerrainPosition(screenPos);
                if (!terrainPos) return null;

                // 步骤2：转换为笛卡尔坐标
                const cartesian = Cesium.Cartesian3.fromRadians(
                    terrainPos.longitude,
                    terrainPos.latitude,
                    terrainPos.height,
                );

                // 步骤3：计算安全高度
                const surfaceNormal = viewer.scene.globe.ellipsoid.geodeticSurfaceNormal(cartesian);
                const elevatedPos = Cesium.Cartesian3.add(
                    cartesian,
                    Cesium.Cartesian3.multiplyByScalar(
                        surfaceNormal,
                        // FLY_OPTIONS.MIN_HEIGHT,
                        terrainPos.height,
                        new Cesium.Cartesian3(),
                    ),
                    new Cesium.Cartesian3(),
                );

                return elevatedPos;
            } catch (error) {
                console.error('坐标获取失败:', error);
                return null;
            }
        };

        // 地形坐标获取
        const getTerrainPosition = async (screenPos) => {
            const ray = viewer.camera.getPickRay(screenPos);
            const position = viewer.scene.globe.pick(ray, viewer.scene);
            if (!position) return null;

            const cartographic = Cesium.Cartographic.fromCartesian(position);
            const [sample] = await Cesium.sampleTerrainMostDetailed(viewer.terrainProvider, [
                cartographic,
            ]);
            return {
                longitude: sample.longitude,
                latitude: sample.latitude,
                height: sample.height + 1, // 防止z-fighting
            };
        };

        // 安全飞行控制
        const flyToSafe = async (targetPos) => {
            const currentHeight = viewer.camera.positionCartographic.height;
            const targetHeight = Cesium.Cartographic.fromCartesian(targetPos).height;

            // 动态调整飞行高度曲线
            // console.log(
            //     '安全高度数据：',
            //     currentHeight,
            //     targetHeight + FLY_OPTIONS.MIN_HEIGHT,
            //     FLY_OPTIONS.MIN_HEIGHT,
            // );
            const altitude = Math.max(
                currentHeight > 10000 ? 10000 : currentHeight,
                targetHeight + FLY_OPTIONS.MIN_HEIGHT,
                FLY_OPTIONS.MIN_HEIGHT,
            );

            viewer.camera.flyTo({
                destination: Cesium.Cartesian3.fromRadians(
                    Cesium.Cartographic.fromCartesian(targetPos).longitude,
                    Cesium.Cartographic.fromCartesian(targetPos).latitude,
                    altitude,
                ),
                orientation: {
                    heading: viewer.camera.heading,
                    // pitch: Cesium.Math.toRadians(FLY_OPTIONS.PITCH_ANGLE),
                    roll: 0,
                },
                easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
                flyOverLongitudeWeight: 0.5, // 路径曲率控制
                maximumHeight: altitude * 1.5, // 防止穿山
                duration: FLY_OPTIONS.DURATION,
            });
        };
        // 添加地面点
        const addSurfacePoint = (position) => {
            var cartographic = Cesium.Cartographic.fromCartesian(position);
            var longitude = Cesium.Math.toDegrees(cartographic.longitude);
            var latitude = Cesium.Math.toDegrees(cartographic.latitude);
            var height = cartographic.height;
            viewer.entities.values.forEach((entity) => {
                if (entity.billboard) {
                    viewer.entities.remove(entity);
                }
            });
            viewer.entities.add({
                name: 'centerPointData',
                position: Cesium.Cartesian3.fromDegrees(longitude, latitude, height),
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
        };

        // end

        // 地图点击事件
        let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction(async function (event) {
            if (isDraw.value) {
                return false;
            }

            const position = await getSafePosition(event.position);
            var cartographic = Cesium.Cartographic.fromCartesian(position);
            var longitude = Cesium.Math.toDegrees(cartographic.longitude);
            var latitude = Cesium.Math.toDegrees(cartographic.latitude);
            const isInChinaMainland = isInChina(longitude, latitude);
            if (!isInChinaMainland) {
                message.error('暂不支持该区域数据查询！');
                return false;
            }
            if (position) {
                await flyToSafe(position);
                addSurfacePoint(position);
            }
            emits('toPostLngLat', {
                lng: longitude,
                lat: latitude,
            });
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        // 鼠标移动获取地理坐标
        handler.setInputAction(async function (movement) {
            if (isDraw.value) {
                return false;
            }
            const movePosition = viewer.scene.pickPosition(movement.endPosition);
            if (movePosition) {
                var cartographic = Cesium.Cartographic.fromCartesian(movePosition);
                var longitude = Cesium.Math.toDegrees(cartographic.longitude);
                var latitude = Cesium.Math.toDegrees(cartographic.latitude);
                emits('toPostLngLat', {
                    lng: longitude,
                    lat: latitude,
                    isMove: true,
                });
            }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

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

        const viewIsInChina = (view) => {
            let originView = view.corners;
            // 中国的大致地理边界
            const chinaWest = 73.66; // 最西端经度
            const chinaEast = 135.05; // 最东端经度
            const chinaSouth = 3.86; // 最南端纬度
            const chinaNorth = 53.56; // 最北端纬度

            const { west, east, south, north } = view;

            if (west) {
                const lngTotal = east * 1 + west * 1;
                const latTotal = north * 1 + south * 1;
                // 考虑台湾岛情况
                originView.point1 = { longitude: lngTotal / 2, latitude: latTotal / 2 };
                originView.point2 = { longitude: (lngTotal / 3) * 2, latitude: (latTotal / 3) * 2 };
                // originView.point3 = { longitude: lngTotal / 3 * 2, latitude: latTotal / 3 };
                // originView.point4 = { longitude: lngTotal / 3, latitude: latTotal / 3 * 2 };
                // console.log(originView);
            }

            // 情况1: 检查是否有至少一个角点在中国范围内
            let chinaPointCount = 0;
            for (const corner of Object.values(originView)) {
                if (isInChina(corner.longitude, corner.latitude)) {
                    chinaPointCount++;
                    if (chinaPointCount >= 1) {
                        return true;
                    }
                }
            }
            // console.log(chinaPointCount);

            // 情况2: 检查视图是否完全包含中国范围
            // 注意：这里需要处理跨越180度经线的情况
            if (west > east) {
                // 跨越180度经线的情况
                // 检查是否包含中国：中国必须在视图的两部分之一中
                const chinaInFirstPart =
                    (west <= chinaWest && 180 >= chinaEast) ||
                    (west <= chinaWest && 180 >= chinaWest) ||
                    (west <= chinaEast && 180 >= chinaEast);
                const chinaInSecondPart =
                    (-180 <= chinaWest && east >= chinaEast) ||
                    (-180 <= chinaWest && east >= chinaWest) ||
                    (-180 <= chinaEast && east >= chinaEast);
                const containsChina = chinaInFirstPart || chinaInSecondPart;

                // 还需要检查纬度是否包含
                if (containsChina && south <= chinaSouth && north >= chinaNorth) {
                    return true;
                }
            } else {
                // 正常情况
                if (
                    west <= chinaWest &&
                    east >= chinaEast &&
                    south <= chinaSouth &&
                    north >= chinaNorth
                ) {
                    return true;
                }
            }

            return false;
        };

        // 地图比例尺绘制事件
        viewer.camera.changed.addEventListener((event) => {
            const viewInChina = viewIsInChina(getScreenCoordinateLonAndLat(viewer));
            viewer.scene.screenSpaceCameraController.minimumZoomDistance = viewInChina
                ? 1200
                : 300000;

            // if (viewer.camera.positionCartographic.height < 1000) {
            //     viewer.camera.setView({
            //         destination: Cesium.Cartesian3.fromDegrees(116.39742, 39.90947, 1000),
            //     })
            // }
            const result = calculateScale() ? calculateScale() : '--km';
            if (result < 1000) {
                emits('updateCesiumMapScale', calculateScale().toFixed(2) + 'm');
            } else {
                emits(
                    'updateCesiumMapScale',
                    calculateScale() ? (calculateScale() / 1000).toFixed(2) + 'km' : '--km',
                );
            }
            // if (result && result < 20000 && lngLatPoint.value) {
            //     roadGeoJsonLoad(getCurrentExtent());
            // }
        });
    };

    const addImageryNew = () => {
        // resourceProvide = new Cesium.WebMapServiceImageryProvider({
        //     url: 'https://newfreemeso.goldwind.com.cn/fmapi/gismap/gismap/base_data_451/wind',
        //     layers: 'raster',
        //     parameters: {
        //         format: 'image/png',
        //         transparent: true,
        //         service: 'WMS',
        //         srs: 'EPSG:4326',
        //     },
        // });
        // resourceProvide = new Cesium.WebMapServiceImageryProvider({
        //     url: 'http://39.105.37.215:8080/geoserver/wind/gwc/service/wmts',
        //     layers: 'wind:speed',
        //     parameters: {
        //         format: 'image/png',
        //         transparent: true,
        //         service: 'WMS',
        //         srs: 'EPSG:4326',
        //     },
        // });
        // 加载矢量切片数据
        resourceProvide = new Cesium.WebMapTileServiceImageryProvider({
            url: 'https://gis.wh-ge.com/whln-map-service/wind/gwc/service/wmts/rest/wind:speed/{TileMatrixSet}/{TileMatrixSet}:{TileMatrix}/{TileRow}/{TileCol}?format=image/png&alpha=0.1',
            // url: 'http://39.105.37.215:8080/geoserver/wind/gwc/service/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=wind:speed&STYLE=&TILEMATRIXSET=EPSG:4326&FORMAT=image/png&TILEMATRIX=EPSG:4326:{TileMatrix}&TILEROW={TileRow}&TILECOL={TileCol}',
            layer: 'wind:speed',
            format: 'image/png',
            style: '',
            tileMatrixSetID: 'EPSG:4326',
            tilingScheme: new Cesium.GeographicTilingScheme(), // 4326必须用GeographicTilingScheme
            maximumLevel: 18,
        });

        // roadProvide = new Cesium.WebMapServiceImageryProvider({
        //     url: 'https://newfreemeso.goldwind.com.cn/fmapi/gismap/gismap/base_data_221/layer_src_line_wms?service=WMS',
        //     layers: 'line',
        //     request: 'GetMap',
        //     parameters: {
        //         format: 'image/png',
        //         transparent: true,
        //         service: 'WMS',
        //         params: '全国道路',
        //     },
        // });
        // var imgMap =
        // viewer.imageryLayers.addImageryProvider(imgMap);
        roadProvide = new Cesium.UrlTemplateImageryProvider({
            url: `https://gis.wh-ge.com:5443/data/gaode/{z}/{x}/{y}.png`,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
            maximumLevel: 18,
        });

        // 高程底图切片数据
        const xyzDemProvider = new Cesium.UrlTemplateImageryProvider({
            url: 'https://gis.wh-ge.com:5443/data/dem/{z}/{x}/{y}.png',
            maximumLevel: 18,
            minimumLevel: 1,
            credit: 'dem',
        });
        // const demLayer = viewer.imageryLayers.addImageryProvider(xyzDemProvider);
        // demLayer.show = true;

        // terrainMap = new Cesium.UrlTemplateImageryProvider({
        //     url:
        //         'https://t7.tianditu.gov.cn/ter_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ter&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
        //         token,
        //     credit: 'Tianditu2',
        // });
        // viewer.imageryLayers.addImageryProvider(geoserverRasterProvider, 11);
        // 光资源图谱（GHI）WMTS 图层 — EPSG:4326 坐标系
        const ghiProvide = new Cesium.WebMapTileServiceImageryProvider({
            url: 'https://gis.wh-ge.com/whln-map-service/ghi/gwc/service/wmts',
            layer: 'ghi:china-ghi',
            style: '',
            format: 'image/png',
            tileMatrixSetID: 'EPSG:4326',
            // GeoServer EPSG:4326 的 TileMatrix 标识格式为 EPSG:4326:{level}
            tileMatrixLabels: Array.from({ length: 19 }, (_, i) => `EPSG:4326:${i}`),
            tilingScheme: new Cesium.GeographicTilingScheme(),
            maximumLevel: 18,
        });

        layerManager.addLayer(xyzDemProvider, '地形图', 'ziyuantupuxuanzhong', 'ziyuantupumoren');
        layerManager.addLayer(ghiProvide, '光资源图谱', 'ziyuantupuxuanzhong', 'ziyuantupumoren');
        layerManager.addLayer(
            resourceProvide,
            '资源图谱',
            'ziyuantupuxuanzhong',
            'ziyuantupumoren',
        );
        layerManager.addLayer(roadProvide, '路网', 'ziyuantupuxuanzhong', 'ziyuantupumoren');
    };

    // 图层管理器
    const layerManager = {
        layers: [],
        // 添加图层
        addLayer: function (provider, name, iconName, iconNameActive) {
            const layer = viewer.imageryLayers.addImageryProvider(provider);
            if (name == '资源图谱' || name == '光资源图谱') {
                layer.alpha = 0.6;
            }
            layer.show = false;
            this.layers.push({
                layer: layer,
                name: name,
            });
            // 创建控制UI
            // this.createLayerControl(layer, name, iconName, iconNameActive);
            // 监听显示状态变化
            this.setupLayerListener(layer);
            return layer;
        },
        // 手动控制图层显示隐藏
        controlLayerShowOrHidden: function (name, value) {
            const index = this.layers.findIndex((item) => item.name === name);
            if (index !== -1) {
                this.layers[index].layer.show = value;
            }
        },
        // 创建图层控制UI
        // createLayerControl: function (layer, name, iconName, iconNameActive) {
        //     const container = document.getElementById('layerControls');
        //     const control = document.createElement('div');
        //     control.className = 'layer-control';
        //     control.innerHTML = `
        //             <label class="layer-control-label">
        //                 <iconpark-icon
        //                         size="14"
        //                         name="${iconName}"
        //                     ></iconpark-icon>
        //                     <iconpark-icon size="14" name="${iconNameActive}"></iconpark-icon>
        //                 <input type="checkbox" checked>
        //                 ${name}
        //             </label>
        //         `;
        //     const checkbox = control.querySelector('input');

        //     // 双向绑定
        //     checkbox.checked = layer.show;
        //     checkbox.addEventListener('change', function () {
        //         layer.show = this.checked;
        //     });

        //     container.appendChild(control);
        // },

        // 设置图层监听器
        setupLayerListener: function (layer) {
            // 使用defineProperty来监听show属性变化
            let currentShow = layer.show;
            Object.defineProperty(layer, 'show', {
                get: function () {
                    return currentShow;
                },
                set: function (value) {
                    if (currentShow !== value) {
                        currentShow = value;
                        if (value) {
                            // 当图层显示时，将其移动到最上层
                            viewer.imageryLayers.raiseToTop(layer);
                        }
                    }
                },
            });
        },

        // 确保所有可见图层按最后激活顺序排列
        raiseVisibleLayers: function () {
            const visibleLayers = this.layers
                .filter((item) => item.layer.show)
                .map((item) => item.layer);

            // 按激活顺序排序（后激活的在上层）
            visibleLayers.forEach((layer) => {
                viewer.imageryLayers.raiseToTop(layer);
            });
        },
    };

    // const addImagery = () => {
    //     //天地图影像

    //     let imageURL1 =
    //         'http://t7.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
    //         token;
    //     let imageURL2 =
    //         'http://t7.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=' +
    //         token;
    //     const tdtImageryProvider = new Cesium.UrlTemplateImageryProvider({
    //         url: imageURL1,
    //         credit: 'Tianditu',
    //     });
    //     const tdtImageryProvider2 = new Cesium.UrlTemplateImageryProvider({
    //         url: imageURL2,
    //         credit: 'Tianditu2',
    //     });
    //     viewer.imageryLayers.addImageryProvider(tdtImageryProvider);
    //     viewer.imageryLayers.addImageryProvider(tdtImageryProvider2);
    // };
    const add3DImagery = () => {
        // 叠加影像服务
        var imgMap = new Cesium.UrlTemplateImageryProvider({
            url: tdtUrl + 'DataServer?T=img_w&x={x}&y={y}&l={z}&tk=' + token,
            subdomains: subdomains,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
            maximumLevel: 18,
        });
        viewer.imageryLayers.addImageryProvider(imgMap);

        // 第三方那个影像底图
        //     let img_arcgis = new Cesium.UrlTemplateImageryProvider({
        // 	name: 'img_arcgis',
        // 	url: 'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
        // });
        // viewer.imageryLayers.addImageryProvider(img_arcgis);
        // 叠加国界服务
        var iboMap = new Cesium.UrlTemplateImageryProvider({
            url: tdtUrl + 'DataServer?T=ibo_w&x={x}&y={y}&l={z}&tk=' + token,
            subdomains: subdomains,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
            maximumLevel: 10,
        });
        viewer.imageryLayers.addImageryProvider(iboMap);

        // var imgMap = new Cesium.UrlTemplateImageryProvider({
        //     url: 'https://api.tianditu.gov.cn/staticimage?tk=' + token,
        //     subdomains: subdomains,
        //     tilingScheme: new Cesium.WebMercatorTilingScheme(),
        //     maximumLevel: 18,
        // });
        // viewer.imageryLayers.addImageryProvider(imgMap);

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
        // viewer.camera.flyTo({
        //     destination: Cesium.Cartesian3.fromDegrees(103.84, 31.15, 17850000),
        //     orientation: {
        //         heading: Cesium.Math.toRadians(348.4202942851978),
        //         pitch: Cesium.Math.toRadians(-89.74026687972041),
        //         roll: Cesium.Math.toRadians(-90),
        //     },
        //     complete: function callback() {
        //         // 定位完成之后的回调函数
        //     },
        // });
        // viewer.camera.setView({
        //     destination: new Cesium.Cartesian3.fromDegrees(103.84, 31.15, 17850000),
        //     orientation: {
        //         heading: Cesium.Math.toRadians(0),
        //         pitch: Cesium.Math.toRadians(-90),
        //         roll: 0,
        //     },
        // });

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

        // // 三维图标服务
        // wtfs.getIcoUrl = function () {
        //     return tdtUrl + 'mapservice/GetIcon?id={id}&tk=' + token;
        // };

        // wtfs.initTDT([
        //     { x: 6, y: 1, level: 2, boundBox: { minX: 90, minY: 0, maxX: 135, maxY: 45 } },
        //     { x: 7, y: 1, level: 2, boundBox: { minX: 135, minY: 0, maxX: 180, maxY: 45 } },
        //     { x: 6, y: 0, level: 2, boundBox: { minX: 90, minY: 45, maxX: 135, maxY: 90 } },
        //     { x: 7, y: 0, level: 2, boundBox: { minX: 135, minY: 45, maxX: 180, maxY: 90 } },
        //     { x: 5, y: 1, level: 2, boundBox: { minX: 45, minY: 0, maxX: 90, maxY: 45 } },
        //     { x: 4, y: 1, level: 2, boundBox: { minX: 0, minY: 0, maxX: 45, maxY: 45 } },
        //     { x: 5, y: 0, level: 2, boundBox: { minX: 45, minY: 45, maxX: 90, maxY: 90 } },
        //     { x: 4, y: 0, level: 2, boundBox: { minX: 0, minY: 45, maxX: 45, maxY: 90 } },
        //     { x: 6, y: 2, level: 2, boundBox: { minX: 90, minY: -45, maxX: 135, maxY: 0 } },
        //     { x: 6, y: 3, level: 2, boundBox: { minX: 90, minY: -90, maxX: 135, maxY: -45 } },
        //     { x: 7, y: 2, level: 2, boundBox: { minX: 135, minY: -45, maxX: 180, maxY: 0 } },
        //     { x: 5, y: 2, level: 2, boundBox: { minX: 45, minY: -45, maxX: 90, maxY: 0 } },
        //     { x: 4, y: 2, level: 2, boundBox: { minX: 0, minY: -45, maxX: 45, maxY: 0 } },
        //     { x: 3, y: 1, level: 2, boundBox: { minX: -45, minY: 0, maxX: 0, maxY: 45 } },
        //     { x: 3, y: 0, level: 2, boundBox: { minX: -45, minY: 45, maxX: 0, maxY: 90 } },
        //     { x: 2, y: 0, level: 2, boundBox: { minX: -90, minY: 45, maxX: -45, maxY: 90 } },
        //     { x: 0, y: 1, level: 2, boundBox: { minX: -180, minY: 0, maxX: -135, maxY: 45 } },
        //     { x: 1, y: 0, level: 2, boundBox: { minX: -135, minY: 45, maxX: -90, maxY: 90 } },
        //     { x: 0, y: 0, level: 2, boundBox: { minX: -180, minY: 45, maxX: -135, maxY: 90 } },
        // ]);

        addImageryNew();
    };
    const addPolygonData = (polygonData) => {
        for (let index = viewer.entities.values.length - 1; index >= 0; index--) {
            const element = viewer.entities.values[index];
            if (element.name == 'polygonData') {
                viewer.entities.remove(element);
            }
        }
        polygonData.map((data) => {
            data.map((itemData) => {
                viewer.entities.add({
                    name: 'polygonData',
                    polygon: {
                        hierarchy: Cesium.Cartesian3.fromDegreesArray(itemData.flat(Infinity)),
                        material: Cesium.Color.GOLD.withAlpha(0.05),
                        perPositionHeight: true,
                        extrudedHeight: 0,
                        outlineColor: Cesium.Color.GOLD,
                        outline: true,
                        outlineWidth: 0,
                    },
                });
            });
        });
    };
    // 切换地图模式
    const changeMapMode = (index, value) => {
        if (index == 0) {
            // 开启资源图谱
            resourceMapKey && (resourceMapKey.show = true);
        } else if (index == 1) {
            // 开启路网
            roadKey && (roadKey.show = true);
        } else if (index == -1) {
            // 关闭资源图谱、关闭路网
            resourceMapKey && (resourceMapKey.show = false);
            roadKey && (roadKey.show = false);
        }

        // if (index == 3) {
        //     // 切换成3D模式
        //     // console.log(viewer.imageryLayers);
        //     // if (tdtImageryProvider) {
        //     //     viewer.imageryLayers.remove(viewer.imageryLayers.get(2));
        //     //     viewer.imageryLayers.remove(viewer.imageryLayers.get(1));
        //     //     tdtImageryProvider = tdtImageryProvider2 = null;
        //     // }
        //     // add3DImagery()
        //     // viewer.imageryLayers.removeAll();
        //     // add3DImagery();
        //     // viewer.scene.morphTo3D(1);
        //     viewer.scene.mode = Cesium.SceneMode.SCENE3D;
        //     // viewer.scene.morphToColumbusView(true);
        //     // var ray = viewer.camera.getPickRay(event.position);
        //     // viewer.scene.globe.pick(ray, viewer.scene);
        //     if (dataSource) {
        //         viewer.zoomTo(dataSource);
        //     }
        //     // viewer.scene.globe.depthTestAgainstTerrain = true;
        // } else if (index == 1) {
        //     // 切换成2D模式（卫星）
        //     // viewer.imageryLayers.removeAll();
        //     // addImagery();
        //     // viewer.scene.morphTo2D(true);
        //     console.log(viewer.imageryLayers);
        //     viewer.scene.mode = Cesium.SceneMode.SCENE2D;
        //     if (dataSource) {
        //         viewer.zoomTo(dataSource);
        //     }
        //     // viewer.scene.globe.depthTestAgainstTerrain = false;
        // } else if (index == 2) {
        //     viewer.camera.pickEllipsoid(event.position, viewer.scene.globe.ellipsoid);
        //     // 切换路况

        // } else if (index == 0) {
        //     // 资源图谱热力图
        // }
        // flyToCenter();
    };
    // 添加地图点数据，并定位点数据中心
    const flyToCenter = (point) => {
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
            console.log(centerPoint);
            console.log(point);
            viewer.entities.add({
                name: 'centerPointData',
                position: Cesium.Cartesian3.fromDegrees(point.x, point.y, point.z),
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
            // （临时调整）
            const heading = viewer.camera.heading;
            const pitch = viewer.camera.pitch;
            console.log(heading, 'heading的值');
            viewer.camera.flyTo({
                easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
                duration: 1.5,
                destination: new Cesium.Cartesian3(centerPoint.x, centerPoint.y, centerPoint.z),
                orientation: {
                    heading: heading,
                    pitch: pitch,
                    roll: 0,
                },
                minimumHeight: 1200,
            });
            // viewer.camera.setView({
            //     destination: new Cesium.Cartesian3.fromDegrees(point.x, point.y, point.z + 10000),
            //     orientation: {
            //         heading: heading,
            //         pitch: Cesium.Math.toRadians(-90),
            //         roll: 0,
            //     },
            // });
            // viewer.camera.flyTo({
            //     easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
            //     duration: 1,
            //     destination: new Cesium.Cartesian3.fromDegrees(centerPoint.x, centerPoint.y, 10000),
            //     orientation: {
            //         heading: Cesium.Math.toRadians(0),
            //         pitch: Cesium.Math.toRadians(-90),
            //         roll: 0,
            //     },
            // });

            // 如果路网按钮开着，需要加载视图内的路网数据
            // roadKey.value && roadGeoJsonLoad(getCurrentExtent());
        }
        // viewer.camera.flyTo({
        //     easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
        //     duration: 1,
        //     destination: new Cesium.Cartesian3(centerPoint.x, centerPoint.y, centerPoint.z + 1500),
        //     orientation: {
        //         heading: Cesium.Math.toRadians(0),
        //         pitch: Cesium.Math.toRadians(-90),
        //         roll: 0,
        //     },
        // });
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
        // console.log(extent);
        // return extent;
        return extent.ymin + ',' + extent.xmin + ',' + extent.ymax + ',' + extent.xmax;
    };
    const roadGeoJsonLoad = async (bbox) => {
        // try {
        //     const response = await fetch(
        //         'http://gisserver.tianditu.gov.cn/TDTService/wfs?service=WFS&version=2.0.0&srsname=EPSG:4326&request=GetFeature&typename=LRDL&outputFormat=application/json&BBOX=' +
        //             bbox,
        //     ); // 替换为你的GeoJSON文件路径
        //     const geoJsonData = await response.json();
        //     console.log(geoJsonData);
        //     dataSource = await Cesium.GeoJsonDataSource.load(geoJsonData, {
        //         clampToGround: true,
        //         stroke: Cesium.Color.YELLOW.withAlpha(0.7),
        //         fill: Cesium.Color.TRANSPARENT,
        //         strokeWidth: 2,
        //     });
        //     viewer.dataSources.add(dataSource);
        // } catch (error) {
        //     console.error('加载GeoJSON数据失败:', error);
        // }
    };

    /* 空间两点距离计算函数 */
    const getLength = (start, end) => {
        // 将起点与终点位置信息从笛卡尔坐标形式转换为Cartographic形式
        let startCartographic = Cesium.Cartographic.fromCartesian(start);
        let endCartographic = Cesium.Cartographic.fromCartesian(end);
        // 初始化测地线
        let geodesic = new Cesium.EllipsoidGeodesic();
        // 设置测地线起点和终点，EllipsoidGeodesic中setEndPoints常与surfaceDistance搭配使用
        geodesic.setEndPoints(startCartographic, endCartographic);
        // 获取起点和终点之间的表面距离，单位为km，规定四舍五入保留两位小数
        // surfaceDistance返回number 单位为m，带小数
        // console.log((geodesic.surfaceDistance / 1000).toFixed(2))
        return (geodesic.surfaceDistance / 1000).toFixed(2);
    };
    /* 空间两点计算中点函数 */
    const getMidpoint = (start, end) => {
        let startPoint = Cesium.Cartographic.fromCartesian(start);
        let endPoint = Cesium.Cartographic.fromCartesian(end);
        let geodesic = new Cesium.EllipsoidGeodesic();
        geodesic.setEndPoints(startPoint, endPoint);
        let geoPoint = geodesic.interpolateUsingFraction(0.5);
        console.log(Cesium.Ellipsoid.WGS84.cartographicToCartesian(geoPoint));
        return Cesium.Ellipsoid.WGS84.cartographicToCartesian(geoPoint);
    };
    const addLabel = (midPoint, labelLength) => {
        return viewer.entities.add({
            name: '中点',
            position: midPoint,
            label: {
                text: labelLength + 'km',
                font: '20px sans-serif',
                fillColor: Cesium.Color.WHITE,
                outlineWidth: 2,
                backgroundColor: Cesium.Color.BLACK,
                showBackground: true,
                style: Cesium.LabelStyle.FILL,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
        });
    };
    /* 测量空间面积 */
    // 方向
    const Bearing = (from, to) => {
        let fromCartographic = Cesium.Cartographic.fromCartesian(from);
        let toCartographic = Cesium.Cartographic.fromCartesian(to);
        let lat1 = fromCartographic.latitude;
        let lon1 = fromCartographic.longitude;
        let lat2 = toCartographic.latitude;
        let lon2 = toCartographic.longitude;
        let angle = -Math.atan2(
            Math.sin(lon1 - lon2) * Math.cos(lat2),
            Math.cos(lat1) * Math.sin(lat2) -
                Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon1 - lon2),
        );
        if (angle < 0) {
            angle += Math.PI * 2.0;
        }
        return angle;
    };
    // 角度
    const pointAngle = (point1, point2, point3) => {
        let bearing21 = this.Bearing(point2, point1);
        let bearing23 = this.Bearing(point2, point3);
        let angle = bearing21 - bearing23;
        if (angle < 0) {
            angle += Math.PI * 2.0;
        }
        return angle;
    };
    const getArea = (positions) => {
        let res = 0;
        for (let i = 0; i < positions.length - 2; i++) {
            let j = (i + 1) % positions.length;
            let k = (i + 2) % positions.length;
            let totalAngle = this.pointAngle(positions[i], positions[j], positions[k]);
            let tempLength1 = this.getLength(positions[j], positions[0]);
            let tempLength2 = this.getLength(positions[k], positions[0]);
            res += (tempLength1 * tempLength2 * Math.sin(totalAngle)) / 2;
        }
        res = res.toFixed(2);
        // console.log(res)
        res = parseFloat(res);
        // console.log(Math.abs(res))
        return Math.abs(res);
    };
    const addArea = (area, positions) => {
        return viewer.entities.add({
            name: '多边形面积',
            position: positions[positions.length - 1],
            label: {
                text: area + '平方公里',
                font: '20px sans-serif',
                fillColor: Cesium.Color.WHITE,
                outlineWidth: 2,
                backgroundColor: Cesium.Color.BLACK,
                showBackground: true,
                style: Cesium.LabelStyle.FILL,
                pixelOffset: new Cesium.Cartesian2(60, -60),
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
        });
    };
    /* 绘制函数 */
    const drawPointLabel = (position, pointNum) => {
        // 本质上就是添加一个点的实体
        return viewer.entities.add({
            name: '点几何对象',
            position: position,
            point: {
                color: Cesium.Color.WHEAT,
                pixelSize: 5,
                outlineWidth: 3,
                disableDepthTestDistance: Number.POSITIVE_INFINITY, //
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND, // 规定贴地
            },
            label: {
                text: pointNum,
                font: '20px sans-serif',
                fillColor: Cesium.Color.WHITE,
                outlineWidth: 2,
                backgroundColor: Cesium.Color.BLACK,
                showBackground: false,
                style: Cesium.LabelStyle.FILL,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            },
        });
    };
    const drawPoint = (position) => {
        // 本质上就是添加一个点的实体
        return viewer.entities.add({
            position: position,
            point: {
                color: Cesium.Color.WHEAT,
                pixelSize: 5,
                outlineWidth: 3,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND, // 规定贴地
            },
        });
    };
    const drawPolyline = (positions) => {
        clearAllDrawn();
        if (positions.length < 1) return;
        return viewer.entities.add({
            name: '线几何对象',
            polyline: {
                positions: positions,
                width: 5.0,
                material: new Cesium.PolylineGlowMaterialProperty({
                    // eslint-disable-next-line new-cap
                    color: Cesium.Color.WHEAT,
                }),
                depthFailMaterial: new Cesium.PolylineGlowMaterialProperty({
                    // eslint-disable-next-line new-cap
                    color: Cesium.Color.WHEAT,
                }),
                clampToGround: true,
            },
        });
    };
    const drawPolygon = (positions) => {
        let viewer = this.viewer;
        if (positions.length < 2) return;
        return viewer.entities.add({
            name: '面几何对象',
            polygon: {
                hierarchy: positions,
                // eslint-disable-next-line new-cap
                material: new Cesium.ColorMaterialProperty(Cesium.Color.WHEAT.withAlpha(0.4)),
            },
        });
    };
    /* 清除实体 */
    const clearAllDrawn = () => {
        tempEntities.value = [];
        pointNum.value = 0;
        viewer.entities.removeAll();
    };
    // 测量距离、面积
    const drawLineMeasureGraphics = (type) => {
        isDraw.value = true;
        let position = [];
        let tempPoints = [];
        let activeShapePoints = [];
        // 开启深度检测
        viewer.scene.globe.depthTestAgainstTerrain = true;
        // 创建场景的HTML canvas元素
        let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        switch (type) {
            // 绘制线
            case 'Polyline':
                // 取消鼠标双击事件
                viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
                    Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
                );
                // 监听鼠标移动
                handler.setInputAction(function (movement) {
                    if (Cesium.defined(floatingPoint.value)) {
                        let newPosition = viewer.scene.pickPosition(movement.endPosition);
                        if (Cesium.defined(newPosition)) {
                            floatingPoint.value.position.setValue(newPosition);
                            activeShapePoints.pop();
                            activeShapePoints.push(newPosition);
                        }
                    }
                }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
                // 左键单击开始画线
                handler.setInputAction(function (click) {
                    let earthPosition = viewer.scene.pickPosition(click.position);
                    if (Cesium.defined(earthPosition)) {
                        floatingPoint.value = drawPoint(earthPosition);
                    }
                    // 获取位置信息
                    // 从相机位置创建一条射线，这条射线通过世界中movement.position像素所在的坐标,返回Cartesian3坐标
                    let ray = viewer.camera.getPickRay(click.position);
                    // 找到射线与渲染的地球表面之间的交点。射线必须以世界坐标给出。返回Cartesian3坐标
                    position = viewer.scene.globe.pick(ray, viewer.scene);
                    tempPoints.push(position); // 记录点位
                    pointNum.value += 1;
                    let tempLength = tempPoints.length; // 记录点数
                    // 调用绘制点的接口
                    let point = drawPointLabel(
                        tempPoints[tempPoints.length - 1],
                        JSON.stringify(pointNum.value),
                    );
                    tempEntities.value.push(point);
                    // 存在超过一个点时
                    if (tempLength > 1) {
                        // 绘制线
                        let pointLength = getLength(
                            tempPoints[tempPoints.length - 2],
                            tempPoints[tempPoints.length - 1],
                        );
                        let midPosition = getMidpoint(
                            tempPoints[tempPoints.length - 2],
                            tempPoints[tempPoints.length - 1],
                        );
                        let pointline = drawPolyline([
                            tempPoints[tempPoints.length - 2],
                            tempPoints[tempPoints.length - 1],
                        ]);
                        let pointLabel = addLabel(midPosition, pointLength);
                        tempEntities.value.push(pointline); // 保存记录
                        tempEntities.value.push(pointLabel);
                    }
                }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
                // 右键单击结束画线
                handler.setInputAction(function (click) {
                    console.log(pointNum.value);
                    activeShapePoints.pop();
                    viewer.entities.remove(activeShapePoints);
                    viewer.entities.remove(floatingPoint.value);
                    tempPoints = []; // 清空点位记录
                    handler.destroy();
                    handler = null;
                    floatingPoint.value = undefined;
                    activeShape.value = undefined;
                    activeShapePoints = [];
                    console.log(pointNum.value);
                }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
                break;
            // 绘制面
            case 'Polygon':
                // 取消鼠标双击事件
                viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
                    Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK,
                );
                // 监听鼠标移动
                handler.setInputAction(function (movement) {
                    if (Cesium.defined(floatingPoint.value)) {
                        let newPosition = viewer.scene.pickPosition(movement.endPosition);
                        if (Cesium.defined(newPosition)) {
                            floatingPoint.value.position.setValue(newPosition);
                            activeShapePoints.pop();
                            activeShapePoints.push(newPosition);
                        }
                    }
                }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
                // 左键单击开始画线
                handler.setInputAction(function (click) {
                    let earthPosition = viewer.scene.pickPosition(click.position);
                    if (Cesium.defined(earthPosition)) {
                        if (activeShapePoints.length === 0) {
                            floatingPoint.value = drawPoint(earthPosition);
                            activeShapePoints.push(earthPosition);
                            const dynamicPositions = new Cesium.CallbackProperty(function () {
                                return new Cesium.PolygonHierarchy(activeShapePoints);
                            }, false);
                            activeShape.value = drawPolygon(dynamicPositions);
                        }
                        activeShapePoints.push(earthPosition);
                    }
                    // 获取位置信息
                    let ray = viewer.camera.getPickRay(click.position);
                    position = viewer.scene.globe.pick(ray, viewer.scene);
                    tempPoints.push(position); // 记录点位
                    let tempLength = tempPoints.length; // 记录点数
                    pointNum.value += 1;
                    // 调用绘制点的接口
                    let point = drawPointLabel(
                        tempPoints[tempPoints.length - 1],
                        JSON.stringify(pointNum.value),
                    );
                    tempEntities.value.push(point);
                    // 存在超过一个点时
                    if (tempLength > 1) {
                        // 绘制线
                        let pointline = drawPolyline([
                            tempPoints[tempPoints.length - 2],
                            tempPoints[tempPoints.length - 1],
                        ]);
                        tempEntities.value.push(pointline); // 保存记录
                    }
                }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
                // 右键单击结束画面
                handler.setInputAction(function (click) {
                    // 选择一个椭球或地图
                    let cartesian = viewer.camera.pickEllipsoid(
                        click.position,
                        viewer.scene.globe.ellipsoid,
                    );
                    if (cartesian) {
                        let tempLength = tempPoints.length;
                        if (tempLength < 3) {
                            alert('闭合操作需要至少3个点嗷');
                        } else {
                            // 闭合最后一条线
                            let pointline = drawPolyline([
                                tempPoints[0],
                                tempPoints[tempPoints.length - 1],
                            ]);
                            tempEntities.value.push(pointline);
                            drawPolygon(tempPoints);
                            let pointArea = getArea(tempPoints);
                            addArea(JSON.stringify(pointArea), tempPoints);
                            tempEntities.value.push(tempPoints);
                            handler.destroy();
                            handler = null;
                        }
                    }
                    activeShapePoints.pop();
                    viewer.entities.remove(activeShapePoints);
                    viewer.entities.remove(floatingPoint.value);
                    floatingPoint.value = undefined;
                    activeShapePoints = [];
                }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
                break;
        }
    };

    watch(
        () => [props.resourceMapKey, props.roadKey, props.terrainMapKey, props.ghiMapKey],
        () => {
            layerManager.controlLayerShowOrHidden('地形图', props.terrainMapKey);
            layerManager.controlLayerShowOrHidden('光资源图谱', props.ghiMapKey);
            layerManager.controlLayerShowOrHidden('资源图谱', props.resourceMapKey);
            layerManager.controlLayerShowOrHidden('路网', props.roadKey);
            layerManager.controlLayerShowOrHidden('aaa', true);

            // if (props.roadKey) {
            //     roadKey.show = true;
            //     viewer.imageryLayers.raiseToTop(roadKey);
            //     console.log(viewer.imageryLayers.indexOf(roadKey));
            // } else {
            //     roadKey.show = false;
            // }
            // if (props.resourceMapKey) {
            //     viewer.imageryLayers.raiseToTop(resourceMapKey);
            // }
            // resourceMapKey && viewer.imageryLayers.remove(resourceMapKey, true) && (resourceMapKey = null);
            // roadKey && viewer.imageryLayers.remove(roadKey, true) && (roadKey = null);
            // if (props.roadKey) {
            //     console.log(roadKey);
            //     // 打开路况，需要吧路况底图图层置顶
            //     addRoad();
            // }
            // if (props.resourceMapKey) {
            //     // viewer.imageryLayers.remove(resourceMapKey, true);
            //     // viewer.imageryLayers.add(resourceMapKey);
            //     addResource();
            //     // viewer.imageryLayers.moveTo(resourceMapKey, viewer.imageryLayers.length - 1);
            // }
        },
        {
            deep: true,
        },
    );
    defineExpose({
        changeMapMode,
        flyToCenter,
        addPolygonData,
        roadKey,
        drawLineMeasureGraphics,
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
    // #layerControls {
    //     transform: translateZ(0);
    // }
    :deep(.cesium-viewer-bottom) {
        display: none;
    }
</style>
<style>
    .cesium-widget {
        height: calc(100vh - 40px);
    }
    #layerControls {
        position: absolute;
        z-index: 999;
        top: 100px;
        right: 34px;
        box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.16);
        border-radius: 2px;
        border: 1px solid #d9d9d9;
        background: #ffffff;
        display: flex;
        align-items: center;
        pointer-events: all;
        font-size: 12px;
    }
    .layer-control {
        padding: 8px;
    }
    .layer-control-label {
        display: flex;
        align-items: center;
    }
    input[type='checkbox'] {
    }
    .layer-control-label input[type='checkbox']:checked + * {
        color: blue;
    }
</style>
