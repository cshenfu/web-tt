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
                    { name: 'N', max: 100 },
                    { name: 'NNW', max: 100 },
                    { name: 'NW', max: 100 },
                    { name: 'WNW', max: 100 },
                    { name: 'W', max: 100 },
                    { name: 'WSW', max: 100 },
                    { name: 'SW', max: 100 },
                    { name: 'SSW', max: 100 },
                    { name: 'S', max: 100 },
                    { name: 'SSE', max: 100 },
                    { name: 'SE', max: 100 },
                    { name: 'ESE', max: 100 },
                    { name: 'E', max: 100 },
                    { name: 'ENE', max: 100 },
                    { name: 'NE', max: 100 },
                    { name: 'NNE', max: 100 },
                ],
            },
            angleAxis: {
                show: false,
                type: 'category'
            },
            radiusAxis: {
                min: 0,
                max: 100,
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
                    data: [100, 98, 32, 21, 12, 55, 100, 98, 32, 21, 12, 55, 100, 98, 32, 21],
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
