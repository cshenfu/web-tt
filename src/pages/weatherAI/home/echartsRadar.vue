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
        const data = [{
            name: '',
            value: 100,
            itemStyle: {
                normal: {
                    color: {
                        type: 'radial',
                        x: 0,
                        y: 0,
                        z: 0,
                        colorSteps: [
                            { offset: 0, color: 'rgba(181, 220, 241, 1)' },
                            { offset: 1, color: 'rgba(255, 255, 255, 1)' }
                        ]
                    }
                }
            }
        }]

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
                        color: 'rgba(228, 230, 238, 1)'
                    }
                },
                axisName: {
                    color: 'rgba(124, 130, 148, 1)',
                    padding: 0,
                    lineHeight: 0,
                },
                splitArea: {
                    show: false
                },
                axisLabel: {
                    show: false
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
                type: 'category'
            },
            radiusAxis: {
                min: 0,
                max: 20,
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
                    show: false
                }
            },
            polar: {
                radius: '75%', // 半径
                center: ['50%', '50%'], // 中心位置
            },
            series: [
                {
                    type: 'bar',
                    data: [2.12, 2.63, 4.93, 12.39, 17.32, 14.17, 8.04, 5.33, 5.43, 6.95, 6.31, 3.37, 3.62, 2.98, 2.2, 2.21],
                    coordinateSystem: 'polar',
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            {
                                offset: 0,
                                color: 'rgba(255, 255, 255, 1)',
                            },
                            {
                                offset: 1,
                                color: 'rgba(181, 220, 241, 1)',
                            },
                        ]),
                    },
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
