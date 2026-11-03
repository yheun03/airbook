import type { ProjectConfig } from './types/project';

/**
 * 기업별 프로젝트를 시작할 때 가장 먼저 수정하는 설정입니다.
 *
 * key는 아래 기업 전용 폴더명과 반드시 같아야 합니다.
 * - components/projects/{key}
 * - assets/scss/projects/{key}
 * - public/images/projects/{key}
 */
export const projectConfig = {
    key: 'onair',
    companyName: '대한항공 결제 과정 안내 클론',
    serviceName: 'KOREAN AIR BOOKING GUIDE',
    locale: 'ko',
    baseURL: '/flight-booking/',
    siteUrl: 'https://yheun03.github.io/flight-booking/',
    favicon: 'images/projects/onair/favicon.svg',
    themeColor: '#051766',
    seo: {
        title: '대한항공 결제 과정 안내 클론',
        titleTemplate: '%s | KOREAN AIR BOOKING GUIDE',
        description: '대한항공의 항공권 검색부터 결제까지를 TEMP 데이터로 안내하는 비공식 클론 코딩 프로젝트.',
        keywords: ['대한항공', '항공 예약', '결제 과정 안내', '클론 코딩'],
        ogImage: 'images/projects/onair/og-image.svg',
        ogImageAlt: '대한항공 결제 과정 안내 비공식 클론',
        twitterCard: 'summary_large_image',
    },
} satisfies ProjectConfig;
