<template>
    <div id="container" :style="{ width: '100%', height: '100%' }"></div>
    <!-- <a-button @click="exportMapToImg">导出成图片</a-button> -->
</template>
<script setup>
    import { nextTick, onMounted, reactive, onUnmounted, watch, ref } from 'vue';
    import GeoJson from './JBNT.json';
    console.log(GeoJson);
    const props = defineProps({
        height: {
            type: Number,
            default: 400,
        },
        sourceData: {
            type: Array,
            default: () => [],
        },
        markerData: {
            type: Array,
            default: () => [],
        },
    });
    const TMap = window.TMap;
    let map = null;
    const markerFormatData = ref([]);
    const LatLngData = reactive([]);
    onMounted(() => {
        nextTick(() => {
            init();
            document.getElementsByClassName('logo-text')[0].parentNode.style.display = 'none';
            document.getElementsByClassName('rotate-circle')[0].parentNode.parentNode.style.transform='scale(0.8)';
        });
    });
    onUnmounted(() => {
        map && map.destroy();
    });
    const formatPolygonData = (data) => {
        const result = [];
        data &&
            data.length &&
            data.map((ele, eleIndex) => {
                result.push({
                    id: 'p' + (eleIndex + 1),
                    styleId: 'polygon',
                    paths: ele.map((p) => {
                        LatLngData.push(new TMap.LatLng(p[0], p[1]));
                        return new TMap.LatLng(p[0], p[1]);
                    }),
                });
            });
        return result;
    };

    // var path = [
    //     [40.03854009824492, 116.26174449920654],
    //     [40.03854009824492, 116.26260280609131],
    //     [40.03870438053774, 116.26341819763184],
    //     [40.038342958971086, 116.26384735107422],
    //     [40.037882965115706, 116.26423358917236],
    //     [40.03768582394209, 116.2642765045166],
    //     [40.037455825185845, 116.26311779022217],
    //     [40.037258682777356, 116.26328945159912],
    //     [40.03719296851454, 116.26243114471436],
    //     [40.037488682198514, 116.26165866851807],
    //     [40.03791582192258, 116.26208782196045],
    //     [40.038178675807515, 116.26140117645264],
    //     [40.03847438521698, 116.26140117645264],
    // ];
    // var path1 = [
    //     [40.041117253378246, 116.2722415837743],
    //     [40.03942536171407, 116.2726277820093],
    //     [40.03970460886076, 116.27483769345417],
    //     [40.041404706498625, 116.27443003983899],
    // ];
    //转为LatLng数组
    // path = path.map((p) => {
    //     return new TMap.LatLng(p[0], p[1]);
    // });
    // path1 = path1.map((p) => {
    //     return new TMap.LatLng(p[0], p[1]);
    // });
    let marker;
    const init = () => {
        let centerLat = 40.038515;
        let centerLng = 116.261744;
        if (props.sourceData.length) {
            centerLat = props.sourceData[0][0][0];
            centerLng = props.sourceData[0][0][1];
        }
        map = new TMap.Map(document.getElementById('container'), {
            center: new TMap.LatLng(centerLat, centerLng),
            // center: new TMap.LatLng(40.1796137674, 112.9253221222),
            // zoom: 15,
            baseMap: [
                {
                    type: 'vector', // 设置成矢量底图
                },
            ],
            renderOptions: {
                preserveDrawingBuffer: true,
            },
            baseMap: {
                // 设置卫星地图
                type: 'satellite',
            },
        });
        var polygon = new TMap.MultiPolygon({
            id: 'polygon-layer',
            map: map,
            styles: {
                // 'polygon': new TMap.ExtrudablePolygonStyle({
                //     color: 'rgba(0,255,255,0)', //面填充色
                //     showBorder: true, //是否显示拔起面的边线
                //     borderWidth: 10, //边线宽度
                //     borderColor: '#ff0000', //边线颜色
                // }),
                polygon: new TMap.PolygonStyle({
                    color: 'rgba(0,255,255,0)', //面填充色
                    showBorder: true, //是否显示拔起面的边线
                    borderWidth: 2, //边线宽度
                    borderColor: '#ff0000', //边线颜色
                }),
            },
            geometries: formatPolygonData(props.sourceData),
        });
        console.log(formatPolygonData(props.sourceData));
        var area = TMap.geometry.computeArea(formatPolygonData(props.sourceData)[0]['paths']);
        console.log(area);
        //初始化marker
        markerFormatData.value = [];

    //    const geoAdd = new TMap.vector.GeoJSONLayer({
    //         map: map,
    //         data: GeoJson,
    //         zIndex: 99,
    //         polygonStyle: new TMap.PolygonStyle({
    //             'color': 'rgba(0,255,255,0.3)', //面填充色
    //             'showBorder': true, //是否显示边线
    //             'borderColor': '#ff0000', //边线颜色
    //             'borderWidth': 1 //边线宽度
    //         })
    //     })

        if (typeof props.markerData !== 'string' && props.markerData.length) {
            props.markerData.forEach((ele, eleIndex) => {
                markerFormatData.value.push({
                    id: 'marker' + eleIndex,
                    // customData: '一组数据',
                    styleId: 'marker',
                    position: new TMap.LatLng(ele.latitude, ele.longitude),
                    properties: {
                        title: 'marker' + eleIndex,
                    },
                });
            });
        }
        console.log('---', markerFormatData.value);

        marker = new TMap.MultiMarker({
            id: 'marker-layer',
            map: map,
            styles: {
                marker: new TMap.MarkerStyle({
                    width: 20,
                    height: 30,
                    anchor: { x: 8, y: 32 },
                }),
            },
            geometries: markerFormatData.value,
            // geometries: [
            //     {
            //         id: 'marker1',
            //         customData: '一组数据',
            //         styleId: 'marker',
            //         position: new TMap.LatLng(27.06628451, 107.2980107),
            //         properties: {
            //             title: 'marker1',
            //         },
            //     },
            //     {
            //         id: 'marker2',
            //         styleId: 'marker',
            //         position: new TMap.LatLng(27.0566344, 107.2795847),
            //         properties: {
            //             title: 'marker2',
            //         },
            //     },
        });
        // //初始化infoWindow
        // var infoWindow = new TMap.InfoWindow({
        //     map: map,
        //     position: new TMap.LatLng(39.984104, 116.307503),
        //     offset: { x: 0, y: -32 }, //设置信息窗相对position偏移像素
        //     content: `<div class="custom-infoWindow"></div>`,
        // });
        // infoWindow.close(); //初始关闭信息窗关闭
        // marker.on('click', function (evt) {
        //     infoWindow.open();
        //     console.log(evt.geometry);
        //     const htmls = `<div class="custom-infoWindow">${
        //         evt.geometry.customData || '空的'
        //     }<p>离开解放东路跨境电商离开家反<br/>倒是路口附近的说法拉开距离看电视剧费多少</p></div>`;
        //     infoWindow.setContent(htmls);
        //     infoWindow.setPosition(evt.geometry.position);
        // });
        var bounds = new TMap.LatLngBounds();
        if (LatLngData.length) {
            LatLngData.forEach((item) => {
                bounds.extend(item);
            });
        }
        map.fitBounds(bounds);
    };
    const checkMarkerData = async (data) => {
        let key = true;
        const paths = formatPolygonData(props.sourceData);
        data &&
            data.length &&
            data.map((item) => {
                paths.forEach((ele) => {
                    if (
                        !TMap.geometry.isPointInPolygon(
                            new TMap.LatLng(item.latitude, item.longitude),
                            ele.paths,
                        )
                    ) {
                        key = false;
                        console.log('不在多边形内的点为：', item);
                    }
                });
            });
        if (!key) {
            console.log('存在Marker数据不在多边形内！');
        }
    };
    watch(
        [() => props.sourceData, () => props.markerData],
        ([source, mark], [sourceOld, markOld]) => {
            if (typeof props.markerData !== 'string' && props.markerData.length) {
                // 后期为了测试验证风机坐标点是否在场区范围内
                checkMarkerData(props.markerData);
                props.markerData.forEach((ele, eleIndex) => {
                    marker.add({
                        id: 'marker' + eleIndex,
                        styleId: 'marker',
                        position: new TMap.LatLng(ele.latitude, ele.longitude),
                        properties: {
                            title: 'marker' + eleIndex,
                        },
                    });
                });
            } else {
                marker && marker.setGeometries([]);
            }
        },
        { deep: true, immediate: true },
    );
    const exportMapToImg = () => {
        var node = document.getElementById('container');
        domtoimage
            .toPng(node)
            .then(function (dataUrl) {
                // 导出图片
                var link = document.createElement('a');
                link.download = 'image.png';
                link.href = dataUrl;
                link.click();
            })
            .catch(function (error) {
                console.error('domtoimage 出现问题! ', error);
            });
    };
</script>
<style lang="scss">
    .custom-infoWindow {
        border-radius: 6px;
        background: yellowgreen;
    }
</style>
