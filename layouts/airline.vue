<template>
    <div class="airline">
        <a href="#airline-main" class="airline__skip">{{ t('onair.skip') }}</a>
        <ClientOnly>
            <header class="airline__header">
                <NuxtLink to="/" class="airline__brand" aria-label="KOREAN AIR 홈">
                    <OnairBrandLogo skyteam />
                </NuxtLink>
                <nav class="airline__nav" :aria-label="t('onair.journey')">
                    <NuxtLink to="/" :class="{ 'is-current': bookingPaths.includes(routePath) }">예약</NuxtLink>
                    <NuxtLink to="/travel-guide">여행 준비</NuxtLink>
                    <NuxtLink to="/my-page">스카이패스</NuxtLink>
                </nav>
                <div class="airline__header-tools">
                    <span class="airline__utility">이벤트&nbsp;&nbsp; 대한민국&nbsp;·&nbsp;한국어&nbsp;&nbsp; 로그인</span>
                    <button class="airline__site-search" type="button" @click="goToSearch">
                        <span>검색</span>
                        <OnairIcon name="search" />
                    </button>
                    <ClientOnly>
                        <OnairDemoTools />
                    </ClientOnly>
                </div>
            </header>
        </ClientOnly>
        <ClientOnly>
            <nav v-if="showServiceNavigation" class="airline__lnb" aria-label="여행 서비스 메뉴">
                <NuxtLink v-for="item in serviceNavigation" :key="item.path" :to="item.path"
                    :class="{ 'is-current': item.matches.includes(routePath) }">
                    {{ item.label }}
                </NuxtLink>
            </nav>
        </ClientOnly>
        <ClientOnly>
            <div v-if="routeStripPaths.includes(routePath)" class="airline__route-strip">
                <div class="airline__routebar" role="region" aria-label="현재 항공편 검색 조건">
                    <strong>{{ routeCode(store.draft.search.from) }}</strong>
                    <span class="airline__routebar-swap" aria-hidden="true">⇄</span>
                    <strong>{{ routeCode(store.draft.search.to) }}</strong>
                    <span class="airline__routebar-divider" />
                    <span><span aria-hidden="true">▣</span> <span class="sr-only">출발일</span>{{
                        formatDate(store.draft.search.departure) || '가는 날' }}</span>
                    <template v-if="store.draft.search.trip === 'roundtrip'">
                        <span aria-hidden="true">→</span>
                        <span><span class="sr-only">귀국일</span>{{ formatDate(store.draft.search.returning) || '오는 날'
                            }}</span>
                    </template>
                    <span class="airline__routebar-divider" />
                    <span><span aria-hidden="true">♙</span> 성인 {{ store.draft.search.adults }}명 · {{ cabinLabel
                    }}</span>
                    <NuxtLink to="/" class="airline__routebar-button">항공편 검색</NuxtLink>
                </div>
            </div>
        </ClientOnly>
        <main id="airline-main" class="airline__main" tabindex="-1">
            <ClientOnly>
                <template v-if="store.ready">
                    <AppSteps v-if="step >= 0" class="airline__steps" :model-value="step" :items="steps" size="sm"
                        aria-label="예약 진행 단계" />
                    <p v-if="store.storageError" class="airline__error" role="alert">{{ t('onair.restoreWarning') }}</p>
                    <slot />
                </template>
                <template #fallback>
                    <p class="airline__loading" role="status">{{ t('onair.loading') }}</p>
                </template>
            </ClientOnly>
        </main>
        <ClientOnly>
            <footer class="airline__footer">
                <div class="airline__footer-links">
                    <section v-for="group in footerGroups" :key="group.title">
                        <strong>{{ group.title }}</strong>
                        <NuxtLink v-for="item in group.items" :key="item.label" :to="item.to">{{ item.label }}
                        </NuxtLink>
                    </section>
                </div>
                <div class="airline__footer-bottom">
                    <NuxtLink to="/" class="airline__footer-brand" aria-label="KOREAN AIR 홈">
                        <OnairBrandLogo />
                    </NuxtLink>
                    <p>{{ t('onair.footerNote') }}</p>
                    <span>© {{ new Date().getFullYear() }} KOREAN AIR BOOKING GUIDE</span>
                </div>
            </footer>
        </ClientOnly>
    </div>
</template>

<script setup lang="ts">
import { useOnairStore } from '~/stores/onair';

const route = useRoute();
const store = useOnairStore();
const { t } = useI18nText();
const routePath = computed(() => route.path.replace(/\/+$/, '') || '/');
const bookingPaths = ['/', '/flights', '/passengers', '/payment', '/confirmation'];
const routeStripPaths = [...bookingPaths.slice(1), '/my-booking', '/itinerary', '/seats', '/meals', '/check-in', '/boarding-pass'];
const serviceNavigationPaths = ['/my-booking', '/itinerary', '/travel-guide', '/restricted-items', '/check-in', '/boarding-pass', '/my-page'];
const serviceNavigation = [
    { path: '/my-booking', label: '예약 조회', matches: ['/my-booking', '/itinerary'] },
    { path: '/travel-guide', label: '여행 준비 안내', matches: ['/travel-guide'] },
    { path: '/baggage', label: '수하물', matches: ['/baggage'] },
    { path: '/restricted-items', label: '반입 제한 물품', matches: ['/restricted-items'] },
    { path: '/check-in', label: '체크인 · 탑승권', matches: ['/check-in', '/boarding-pass'] },
    { path: '/my-page', label: '마이페이지', matches: ['/my-page', '/seats', '/meals'] },
];
const footerGroups = [
    { title: '회사소개', items: [{ label: '대한항공에 대하여', to: '/travel-guide' }, { label: '기업지배구조', to: '/travel-guide' }] },
    { title: '고객지원', items: [{ label: '공지사항', to: '/travel-guide' }, { label: '고객의 말씀', to: '/travel-guide' }, { label: '서비스센터', to: '/travel-guide' }] },
    { title: '약관 및 규정', items: [{ label: '개인정보 처리방침', to: '/settings' }, { label: '운송약관 및 고지사항', to: '/restricted-items' }] },
    { title: '기타 안내', items: [{ label: '기업 출장 / 전용기', to: '/travel-guide' }, { label: '항공교통이용자 서비스 계획', to: '/travel-guide' }] },
    { title: '인기 방문국가', items: [{ label: '미국', to: '/' }, { label: '일본', to: '/' }, { label: '중국', to: '/' }] },
];
const showServiceNavigation = computed(() => serviceNavigationPaths.includes(routePath.value));
const step = computed(() => {
    if (routePath.value === '/flights') return 1;
    if (routePath.value === '/passengers' || routePath.value === '/payment') return 2;
    return -1;
});
const steps = computed(() => [
    { title: '검색', status: 'done' as const },
    { title: t('onair.flightSelect') },
    { title: t('onair.payment') },
]);
const cabinLabel = computed(() => ({ economy: '일반석', prestige: '프레스티지석', first: '일등석' })[store.draft.search.cabin]);
const routeCode = (code: string) => ['ICN', 'GMP'].includes(code) ? 'SEL' : code;
const formatDate = (value: string) => {
    if (!value) return '';
    const date = new Date(`${value}T12:00:00`);
    return `${date.getMonth() + 1}월 ${date.getDate()}일 (${['일', '월', '화', '수', '목', '금', '토'][date.getDay()]})`;
};
async function goToSearch() {
    if (routePath.value !== '/') await navigateTo('/');
    await nextTick();
    document.getElementById('departure-airport')?.focus();
}
</script>
