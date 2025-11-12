export const pointDistance = (pointA, pointB) => {
    console.log(pointA, pointB);
    let distance = 0;
    const earthRadius = 6371;
    // 将角度转换为弧度
    const toRadians = (degrees) => {
        return degrees * Math.PI / 180;
    };
    const lat1 = parseFloat(pointA.latitude);
    const lon1 = parseFloat(pointA.longitude);
    const lat2 = parseFloat(pointB.latitude);
    const lon2 = parseFloat(pointB.longitude);

    console.log(lat1, lon1, lat2, lon2);

    const dLat = toRadians(Math.abs(lat2 - lat1));
    const dLon = toRadians(Math.abs(lon2 - lon1));

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    console.log(a, c);
    // 默认返回公里数
    let dist = earthRadius * c;

    distance = dist.toFixed(6);
    return distance;
};