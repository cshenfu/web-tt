// 专门处理场区多边形区域数据
export const findPolygonCenter = (polygon) => { 
    console.log(polygon, '多边形数据');
    const regionData = [];
    let centerPoint = null;
    let maxLng = polygon[0]['longitude'];
    let maxLat = polygon[0]['latitude'];
    let minLng = polygon[0]['longitude'];
    let minLat = polygon[0]['latitude'];
    for (let i = 0; i < polygon.length; i++) { 
        const ele = polygon[i];
        if (!regionData.includes(ele['regionCode'])) {
            regionData.push(ele['regionCode'])
        }
        if (ele['longitude'] > maxLng) {
            maxLng = ele['longitude'];
        } else if (ele['longitude'] < minLng) { 
            minLng = ele['longitude'];
        }
        if (ele['latitude'] > maxLat) {
            maxLat = ele['latitude'];
        } else if (ele['latitude'] < minLat) { 
            minLat = ele['latitude'];
        }
    }
    if (regionData.length == 0) {
        return null;
    }
    console.log(minLng, maxLng, minLat, maxLat);
    if (regionData.length == 1) {
        // 代表一个封闭多边形区域 
        let totalLng = polygon.reduce((pre, cur) => {
            return pre + parseFloat(cur['longitude']);
        }, 0);
        let totalLat = polygon.reduce((pre, cur) => {
            return pre + parseFloat(cur['latitude']);
        }, 0);
        centerPoint = {
            longitude: totalLng / polygon.length,
            latitude: totalLat / polygon.length
        }
    } else {
        // 代表多个封闭多边形区域
        centerPoint = {
            longitude: (parseFloat(minLng) + parseFloat(maxLng)) / 2,
            latitude: (parseFloat(minLat) + parseFloat(maxLat)) / 2
        }
    }
    console.log(centerPoint, '场区中心点坐标');
    return centerPoint;
};