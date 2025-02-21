<template>
    <div class="tdMap-template">
        <div id="tianditu" style="width: 100%; height: 100%"></div>
    </div>
</template>
<script setup>
    import { ref, onMounted, nextTick, watch, onBeforeUnmount, reactive } from 'vue';
    // import iconImg from '@/assets/img/address.png';
    import iconImg from '@/assets/img/fan.png';
    let map = ref(null);
    let marker;
    let T = window.T;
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
    // 添加多边形拐点
    const addPolygon = () => {
        console.log(123456789);
        const points = formatPolygonData(props.sourceData);
        console.log(points);
        points.length && points.map(ele => {
            const polygon = new T.Polygon([ele], {
                color: '#FF3E3E',
                weight: 2,
                opacity: 1,
                fillColor: '#FF3E3E',
                fillOpacity: 0.15,
            });
            map.value.addOverLay(polygon);
        });
        // 多维数组情况下需要转换成一维数组
        map.value.setViewport(points.flat(Infinity));
    };
    // 添加风机标注点
    const addMarkerFan = () => {
        const icon = new T.Icon({
            iconUrl: iconImg,
            iconSize: new T.Point(20, 22),
        });
        props.markerData.forEach((ele, eleIndex) => {
            const point = new T.LngLat(ele.longitude, ele.latitude);
            marker = new T.Marker(point, {
                type: 'point',
                icon: icon,
                zIndexOffset: 100,
            });
            map.value.addOverLay(marker);
        });
    };
    const onInitMap = () => {
        map.value = new T.Map('tianditu');
        map.value.centerAndZoom(new T.LngLat(104.40769, 37.19945), 14);
        map.value.enableScrollWheelZoom();
        // 矢量地形底图
        let imageURL1 =
            'http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=429657aadca28e2e467243852a0b388d';
        let lay1 = new T.TileLayer(imageURL1, { minZoom: 1, maxZoom: 18 });
        // 矢量标注图
        let imageURL2 =
            'http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=429657aadca28e2e467243852a0b388d';
        let lay2 = new T.TileLayer.TDT(imageURL2, { minZoom: 1, maxZoom: 18 });
        map.value.addLayer(lay1);
        map.value.addLayer(lay2);
        addPolygon();
    };
    const formatPolygonData = (data) => {
        console.log(data);
        const result = [];
        data &&
            data.length &&
            data.map((ele, eleIndex) => {
                result[eleIndex] = [];
                ele.map((p) => {
                    result[eleIndex].push(new T.LngLat(p[1], p[0]));
                });
            });
        return result;
    };
    watch(
        [() => props.sourceData, () => props.markerData],
        ([source, mark], [sourceOld, markOld]) => {
            if (typeof props.markerData !== 'string' && props.markerData.length) {
                addMarkerFan();
            } else {
                try {
                    // 清除所有的风机标点
                    const allMarkers = map.value.getOverlays();
                    allMarkers.length &&
                        allMarkers.forEach((item) => {
                            if (item.options && item.options.type === 'point') {
                                map.value.removeOverLay(item);
                            }
                        });
                } catch (error) {
                    console.log(error);
                }
            }
        },
        { deep: true, immediate: true },
    );
    onMounted(() => {
        nextTick(() => {
            onInitMap();
            document.getElementsByClassName('tdt-control-container')[0].style.display = 'none';
        });
    });
    onBeforeUnmount(() => {
        if (map.value) {
            map.value = null;
            const parentEle = document.getElementsByClassName('tdMap-template')[0];
            const childEle = document.getElementById('tianditu');
            if (parentEle && childEle) {
                parentEle.removeChild(childEle);
            }
            // 手动添加子节点进来
            const childEleAdd = document.createElement('div');
            childEleAdd.id = 'tianditu';
            childEleAdd.style.width = '100%';
            childEleAdd.style.height = `100%`;
            parentEle.appendChild(childEleAdd);
        }
    });
</script>
