import {
    Modal
} from 'ant-design-vue';
import {
    h
} from 'vue';

export const isWithinDateRange = () => {
    const current = new Date();
    const start = new Date(2025, 10, 17, 18, 0, 0); // 2025-10-30 18:00:00
    const end = new Date(2025, 10, 18, 12, 0, 0); // 2025-11-04 12:00:00
    const result = (current >= start && current < end) && sessionStorage.getItem('userName') !== 'WHLN-YANSHI' && sessionStorage.getItem('userName') !== 'WHLN-EYS-TEST' && sessionStorage.getItem('userName') !== 'WHLN-PSD' && sessionStorage.getItem('userName') !== 'whln-test' && sessionStorage.getItem('userId') !== '25' && sessionStorage.getItem('userId') !== '125';
    if (result) {
        Modal.info({
            title: '温馨提示',
            content: h(
                'div', {
                    class: 'softdog-modal-content',
                },
                [
                    h('p', '该服务升级更新中，敬请期待。'),
                    h(
                        'p', {
                            class: 'softdog-modal-description',
                        },
                        [
                            '',
                            h('div', [
                                '如有问题可联系平台客服：',
                                h(
                                    'span', {
                                        class: 'self-bar',
                                    },
                                    '155-6259-8617',
                                ),
                            ]),
                        ],
                    ),
                ],
            ),
        });
    }
    return result;
}