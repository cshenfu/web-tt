<template>
    <div id="echartsRadar"></div>
</template>
<script setup>
    import { onMounted } from 'vue';
    import * as echarts from 'echarts';
    const onInitEcharts = () => {
        var chartDom = document.getElementById('echartsRadar');
        var myChart = echarts.init(chartDom);
        var option;
        const datas = [2.12, 2.63, 4.93, 12.39, 17.32, 14.17, 8.04, 5.33, 5.43, 6.95, 6.31, 3.37, 3.62, 2.98, 2.2, 2.21];
        // const datas = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20];
        const formatData = (data) => {
            const nameArr = [
                { name: 'N' },
                { name: 'NNW' },
                { name: 'NW' },
                { name: 'WNW' },
                { name: 'W' },
                { name: 'WSW' },
                { name: 'SW' },
                { name: 'SSW' },
                { name: 'S' },
                { name: 'SSE' },
                { name: 'SE' },
                { name: 'ESE' },
                { name: 'E' },
                { name: 'ENE' },
                { name: 'NE' },
                { name: 'NNE' },
            ];
            for (let i = 0; i < nameArr.length; i++) {
                nameArr[i]['value'] = data[i];
                // if (i < 4 || i > 11) {
                nameArr[i]['itemStyle'] = {
                    // color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    //     {
                    //         offset: 0,
                    //         color: 'rgba(255, 255, 255, 1)',
                    //     },
                    //     {
                    //         offset: 1,
                    //         color: 'rgba(3, 137, 234, 1)',
                    //     },
                    // ]),
                    color: {
                        type: 'radial',
                        x: 0.5,
                        y: 0.5,
                        r: 3,
                        colorStops: [
                            { offset: 0, color: 'rgba(255, 255, 255, 1)' },
                            { offset: 1, color: 'rgba(181, 220, 241, 1)' },
                        ],
                    },
                };
                // } else {
                //     nameArr[i]['itemStyle'] = {
                //         color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                //             {
                //                 offset: 1,
                //                 color: 'rgba(255, 255, 255, 1)',
                //             },
                //             {
                //                 offset: 0,
                //                 color: 'rgba(181, 220, 241, 1)',
                //             },
                //         ]),
                //         // color: {
                //         //     type: 'radial',
                //         //     x: 0, y: 1, r: 1,
                //         //     colorStops: [
                //         //     { offset: 0, color: '#36D1DC' },
                //         //     { offset: 1, color: '#5B86E5' }
                //         //     ]
                //         // }
                //     };
                // }
            }
            return nameArr;
        };
        option = {
            radar: {
                // shape: 'circle',
                // splitLine: {
                //     show: true,
                //     lineStyle: {
                //         color: 'red'
                //     },
                // },
                axisLine: {
                    show: true, //是否显示坐标轴轴线
                    lineStyle: {
                        color: 'rgba(228, 230, 238, 1)',
                    },
                },
                axisName: {
                    color: 'rgba(124, 130, 148, 1)',
                    padding: 0,
                    lineHeight: 0,
                },
                splitArea: {
                    show: false,
                },
                axisLabel: {
                    show: false,
                },
                indicator: [
                    { name: 'N', max: 20 },
                    { name: 'NNW', max: 20 },
                    { name: 'NW', max: 20 },
                    { name: 'WNW', max: 20 },
                    { name: 'W', max: 20 },
                    { name: 'WSW', max: 20 },
                    { name: 'SW', max: 20 },
                    { name: 'SSW', max: 20 },
                    { name: 'S', max: 20 },
                    { name: 'SSE', max: 20 },
                    { name: 'SE', max: 20 },
                    { name: 'ESE', max: 20 },
                    { name: 'E', max: 20 },
                    { name: 'ENE', max: 20 },
                    { name: 'NE', max: 20 },
                    { name: 'NNE', max: 20 },
                ],
            },
            angleAxis: {
                show: false,
                type: 'category',
            },
            radiusAxis: {
                min: 0,
                max: Math.max(...datas) + 0.3, // 保证数据不遮盖边界线
                axisLabel: {
                    show: false,
                },
                axisTick: {
                    show: false, //是否显示坐标轴刻度
                },
                axisLine: {
                    show: false, //是否显示坐标轴轴线
                },
                splitLine: {
                    show: false,
                },
            },
            polar: {
                radius: '75%', // 半径
                center: ['50%', '50%'], // 中心位置
            },
            series: [
                {
                    type: 'bar',
                    // data: formatData(datas),
                    data: datas.map((value, index) => {
                        const angle = (((index * 360) / 32) * Math.PI) / 180; // 计算角度（弧度）
                        return {
                            value,
                            itemStyle: {
                                color: {
                                    type: 'linear',
                                    x: 0.5 + 0.5 * Math.cos(angle), // 渐变终点 x
                                    y: 0.5 + 0.5 * Math.sin(angle), // 渐变终点 y
                                    x2: 0.5,
                                    y2: 0.5, // 起点固定在中心
                                    colorStops: [
                                        { offset: 1, color: 'rgba(181, 220, 241, 1)' }, // 中心金色
                                        { offset: 0, color: 'rgba(255, 255, 255, 1)' }, // 边缘橙红
                                    ],
                                },
                            },
                        };
                    }),
                    coordinateSystem: 'polar',
                },
            ],
        };

        option && myChart.setOption(option);
    };
    onMounted(() => {
        onInitEcharts();
    });
</script>
<style>
    #echartsRadar {
        width: 300px;
        height: 200px;
    }
</style>
