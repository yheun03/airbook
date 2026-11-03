<template>
    <div class="airline-home">
        <div class="airline-booking-stage"
            :style="{ '--onair-booking-bg': `url(&quot;${referenceAsset('main-bg-img-motif-pc.jpg')}&quot;)`, '--onair-booking-bg-mobile': `url(&quot;${referenceAsset('main-bg-img-motif-mo.jpg')}&quot;)` }">
            <section class="airline-search ui-quickbooking quickbookings" :aria-label="t('onair.search')">
                <nav class="airline-search__quick-nav ui-quickbooking__tabs" aria-label="빠른 메뉴">
                    <NuxtLink to="/" class="is-current" aria-current="page">
                        <OnairIcon name="flight" />항공권 예매
                    </NuxtLink>
                    <NuxtLink to="/my-booking">
                        <OnairIcon name="profile" />나의 여행
                    </NuxtLink>
                    <NuxtLink to="/check-in">
                        <OnairIcon name="ticket" />체크인
                    </NuxtLink>
                    <NuxtLink to="/travel-guide">
                        <OnairIcon name="time" />출도착 / 스케줄
                    </NuxtLink>
                </nav>
                <form
                    class="airline-search__panel ui-quickbooking__panel ui-quickbooking__panel-inner quickbookings__panel -booking -active"
                    @submit.prevent="submit" @keydown.esc.prevent="closePanel()">
                    <div class="airline-search__top ui-quickbooking__options">
                        <div class="airline__inline">
                            <div class="airline-search__modes" role="group" aria-label="예매 방식">
                                <button type="button" :class="{ 'is-active': bookingMode === 'fare' }"
                                    @click="bookingMode = 'fare'">예매</button>
                                <button type="button" :class="{ 'is-active': bookingMode === 'miles' }"
                                    @click="bookingMode = 'miles'">마일리지 예매</button>
                            </div>
                            <AppChoice v-model="form.trip" type="radio" variant="chip" name="trip" value="roundtrip"
                                :label="t('onair.roundtrip')" />
                            <AppChoice v-model="form.trip" type="radio" variant="chip" name="trip" value="oneway"
                                :label="t('onair.oneway')" />
                            <button type="button" class="airline-search__multi-city"
                                @click="panelAnnouncement = '다구간 예약은 실제 대한항공 홈페이지에서 확인해 주세요.'">다구간
                                <span aria-hidden="true">?</span></button>
                        </div>
                        <AppChoice v-model="nearbyDates" class="ui-quickbooking__search-option -flexible-check"
                            label="가까운 날짜 함께 조회" />
                    </div>
                    <div class="airline-search__fields ui-quickbooking__search quickbookings__booking-wrap">
                        <div
                            class="airline-search__fromto ui-quickbooking__search-option quickbookings__separate -fromto -itinerary">
                            <button id="departure-airport" class="korean-search-field korean-search-field--airport"
                                type="button" aria-haspopup="dialog" aria-controls="airport-search-panel"
                                :aria-expanded="activePanel === 'from'" @click="togglePanel('from')">
                                <span class="sr-only">{{ t('onair.from') }}</span>
                                <strong>{{ form.from }}</strong>
                                <small>{{ airport(form.from).city }}/{{ airport(form.from).name }}</small>
                            </button>
                            <AppButton class="airline-search__swap" unstyled :aria-label="t('onair.swap')"
                                @click="swap">⇄
                            </AppButton>
                            <button id="arrival-airport" class="korean-search-field korean-search-field--airport"
                                type="button" aria-haspopup="dialog" aria-controls="airport-search-panel"
                                :aria-expanded="activePanel === 'to'" @click="togglePanel('to')">
                                <span class="sr-only">{{ t('onair.to') }}</span>
                                <strong>{{ form.to }}</strong>
                                <small>{{ airport(form.to).city }}/{{ airport(form.to).name }}</small>
                            </button>
                        </div>
                        <div class="airline-search__search-inner ui-quickbooking__search-inner">
                            <button id="departure-date"
                                class="korean-search-field korean-search-field--date ui-quickbooking__search-option quickbookings__separate -date"
                                type="button" aria-haspopup="dialog" aria-controls="date-search-panel"
                                :aria-expanded="activePanel === 'dates'" @click="togglePanel('dates')">
                                <span>{{ form.trip === 'roundtrip' ? '출발일' : t('onair.departureDate') }}</span>
                                <strong>
                                    <OnairIcon name="calendar" />{{ shortDate(form.departure) }}<template
                                        v-if="form.trip === 'roundtrip'"> ~ {{ shortDate(form.returning) }}</template>
                                </strong>
                            </button>
                            <button id="travelers"
                                class="korean-search-field korean-search-field--passengers ui-quickbooking__search-option quickbookings__separate -passenger"
                                type="button" aria-haspopup="dialog" aria-controls="passenger-search-panel"
                                :aria-expanded="activePanel === 'travelers'" @click="togglePanel('travelers')">
                                <span>{{ t('onair.travelers') }}</span>
                                <strong>성인 {{ form.adults }} <small>· 소아 0 · 유아 0</small></strong>
                            </button>
                            <button id="cabin-class"
                                class="korean-search-field korean-search-field--class ui-quickbooking__search-option quickbookings__separate -class -seats"
                                type="button" aria-haspopup="dialog" aria-controls="class-search-panel"
                                :aria-expanded="activePanel === 'class'" @click="togglePanel('class')">
                                <span>좌석 등급</span>
                                <strong>{{ cabinLabel }}</strong>
                            </button>
                            <AppButton id="search-submit"
                                class="airline-search__submit ui-quickbooking__search-button quickbookings__separate -search"
                                type="submit" variant="fill" tone="primary" size="lg">
                                {{ t('onair.searchFlights') }}
                            </AppButton>
                        </div>
                    </div>
                    <div v-if="activePanel === 'from' || activePanel === 'to'" id="airport-search-panel"
                        class="korean-search-panel korean-airport-panel" role="dialog" aria-modal="false"
                        aria-labelledby="airport-search-title">
                        <header>
                            <h2 id="airport-search-title">지역과 도시 선택</h2>
                            <button type="button" data-panel-close aria-label="공항 선택 닫기"
                                @click="closePanel()">×</button>
                        </header>
                        <div class="korean-airport-panel__body">
                            <nav aria-label="지역">
                                <button v-for="(region, index) in regions" :key="region" type="button"
                                    :class="{ 'is-active': index === selectedRegion }"
                                    :aria-pressed="index === selectedRegion" @click="selectedRegion = index">{{
                                        region }}</button>
                            </nav>
                            <div>
                                <strong>대한항공 취항지</strong>
                                <button v-for="item in filteredAirports" :key="item.value" type="button"
                                    :aria-label="`${item.city} ${item.name} ${item.value} 선택`"
                                    @click="selectAirport(item.value)">
                                    <span>
                                        <OnairIcon name="flight" />{{ item.city }} / {{ item.name }}
                                    </span>
                                    <b>{{ item.value }}</b>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div v-if="activePanel === 'dates'" id="date-search-panel"
                        class="korean-search-panel korean-calendar-panel" role="dialog" aria-modal="false"
                        aria-labelledby="date-search-title">
                        <header>
                            <h2 id="date-search-title">출발일</h2>
                            <button type="button" data-panel-close aria-label="날짜 선택 닫기"
                                @click="closePanel()">×</button>
                        </header>
                        <div class="korean-calendar-panel__top">
                            <button type="button" :class="{ 'is-active': form.trip === 'roundtrip' }"
                                @click="form.trip = 'roundtrip'">왕복</button>
                            <button type="button" :class="{ 'is-active': form.trip === 'oneway' }"
                                @click="form.trip = 'oneway'">편도</button>
                            <label><input type="checkbox" /> 가까운 날짜 함께 조회</label>
                        </div>
                        <div class="korean-calendar-panel__months">
                            <section v-for="month in calendarMonths" :key="month.key">
                                <h3>{{ month.year }}년 {{ month.month + 1 }}월</h3>
                                <div class="korean-calendar-panel__week"><span v-for="day in weekDays" :key="day">{{ day
                                        }}</span></div>
                                <div class="korean-calendar-panel__days">
                                    <button v-for="(day, index) in month.days" :key="`${month.key}-${index}`"
                                        type="button" :disabled="!day || day < dateAfter(0)"
                                        :aria-label="day ? fullDate(day) : undefined"
                                        :aria-pressed="day ? day === form.departure || day === form.returning : undefined"
                                        :class="{ 'is-selected': day === form.departure || day === form.returning, 'is-range': inRange(day) }"
                                        @click="day && selectDate(day)">{{ day ? Number(day.slice(-2)) : '' }}</button>
                                </div>
                            </section>
                        </div>
                        <footer>키보드 이용방법 <span aria-hidden="true">?</span></footer>
                    </div>
                    <div v-if="activePanel === 'travelers'" id="passenger-search-panel"
                        class="korean-search-panel korean-passenger-panel" role="dialog" aria-modal="false"
                        aria-labelledby="passenger-search-title">
                        <header>
                            <h2 id="passenger-search-title">승객 선택</h2>
                            <button type="button" data-panel-close aria-label="승객 선택 닫기"
                                @click="closePanel()">×</button>
                        </header>
                        <div class="korean-passenger-panel__counts">
                            <div>
                                <strong>성인 <small>만 12세 이상</small></strong>
                                <span><button type="button" aria-label="성인 인원 감소" :disabled="form.adults <= 1"
                                        @click="changeAdults(-1)">−</button><b>{{ form.adults }}</b><button
                                        type="button" aria-label="성인 인원 증가" :disabled="form.adults >= 2"
                                        @click="changeAdults(1)">＋</button></span>
                            </div>
                            <div><strong>소아 <small>만 2~11세</small></strong><span><button type="button"
                                        disabled>−</button><b>0</b><button type="button" disabled>＋</button></span>
                            </div>
                            <div><strong>유아 <small>만 2세 미만</small></strong><span><button type="button"
                                        disabled>−</button><b>0</b><button type="button" disabled>＋</button></span>
                            </div>
                        </div>
                        <button type="button" class="korean-passenger-panel__age">나이계산기 <span
                                aria-hidden="true">⌄</span></button>
                        <div class="korean-passenger-panel__notice">
                            <strong>소아/유아 및 만 14세 미만 승객 안내</strong>
                            <ul>
                                <li>소아는 첫 번째 항공편 출발일 기준 만 2세 이상 만 12세 미만입니다.</li>
                                <li>유아는 첫 번째 항공편 출발일 기준 만 2세 미만이며 보호자와 함께 예약해야 합니다.</li>
                            </ul>
                            <strong>구매와 동시승급 진행 시 유의사항</strong>
                            <ul>
                                <li>본 화면의 승객 정보는 안내용 TEMP 데이터이며 실제 예약이 발생하지 않습니다.</li>
                            </ul>
                        </div>
                    </div>
                    <div v-if="activePanel === 'class'" id="class-search-panel"
                        class="korean-search-panel korean-class-panel" role="dialog" aria-modal="false"
                        aria-labelledby="class-search-title">
                        <header>
                            <h2 id="class-search-title">좌석 등급 선택</h2>
                            <button type="button" data-panel-close aria-label="좌석 등급 선택 닫기"
                                @click="closePanel()">×</button>
                        </header>
                        <div class="korean-class-panel__options">
                            <button v-for="item in cabinClasses" :key="item.value" type="button"
                                :class="{ 'is-active': form.cabin === item.value }"
                                :aria-pressed="form.cabin === item.value" @click="selectCabinClass(item.value)">{{
                                    item.label }}</button>
                        </div>
                        <label class="korean-class-panel__upgrade">
                            <span>마일리지로 좌석 승급을 하시겠습니까?</span>
                            <input v-model="upgradeWithMiles" type="checkbox" />
                        </label>
                    </div>
                    <p class="sr-only" aria-live="polite">{{ panelAnnouncement }}</p>
                    <p v-if="error" id="search-error" class="airline__error" role="alert" tabindex="-1">{{
                        t(`onair.${error}`) }}</p>
                </form>
            </section>
        </div>
        <section class="airline-home-banner"
            :style="{ '--onair-banner-bg': `url(&quot;${referenceAsset('main_banner_faq_pc_bg.jpg')}&quot;)` }">
            <div>
                <strong>대한항공과 아시아나항공의 통합 정보를 한 눈에</strong>
                <span>자주 묻는 질문과 주요 안내를 확인해 보세요.</span>
                <NuxtLink to="/travel-guide">자세히 보기</NuxtLink>
            </div>
            <img :src="referenceAsset('main_banner_faq_pc_object.png')" alt="" />
        </section>
        <section class="airline-promotions" aria-labelledby="promotion-title">
            <h2 id="promotion-title" class="sr-only">서비스 안내</h2>
            <div class="airline-promotions__scroller">
                <NuxtLink v-for="promotion in promotions" :key="promotion.title" :to="promotion.to"
                    class="airline-promotion">
                    <img :src="referenceAsset(promotion.image)" alt="" />
                    <strong>{{ promotion.title }}</strong>
                </NuxtLink>
            </div>
        </section>
        <section class="airline-home-notice" aria-labelledby="home-notice-title">
            <div>
                <header>
                    <h2 id="home-notice-title">알려드립니다</h2>
                    <NuxtLink to="/travel-guide">목록보기</NuxtLink>
                </header>
                <ul>
                    <li v-for="notice in notices" :key="notice.title">
                        <NuxtLink to="/travel-guide">{{ notice.title }}</NuxtLink>
                        <time>{{ notice.date }}</time>
                    </li>
                </ul>
            </div>
            <NuxtLink to="/my-page" class="airline-home-notice__app">
                <div><span>대한항공 My 앱</span><small>내 손안의 여행 큐레이터</small></div>
                <img :src="referenceAsset('A_PC_NEW_CI_ko.png')" alt="" />
            </NuxtLink>
        </section>
        <section class="airline-experience" aria-labelledby="experience-title">
            <div>
                <h2 id="experience-title">여행의 완성을 위한 경험</h2>
                <div>
                    <NuxtLink v-for="item in experiences" :key="item.label" :to="item.to">
                        <img :src="referenceAsset(item.image)" alt="" />
                        <strong>{{ item.label }}</strong>
                    </NuxtLink>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { useOnairStore } from '~/stores/onair';
import { airport, airports, dateAfter } from '~/utils/onair';
import type { AirportCode, CabinClass } from '~/types/onair';

definePageMeta({ layout: 'airline' });
const runtimeConfig = useRuntimeConfig();
const referenceAsset = (file: string) => `${runtimeConfig.app.baseURL}images/projects/onair/reference/${encodeURIComponent(file)}`;
const store = useOnairStore();
const { t } = useI18nText();
const form = reactive({ ...store.draft.search });
const error = ref('');
const activePanel = ref<'from' | 'to' | 'dates' | 'travelers' | 'class' | ''>('');
const panelAnnouncement = ref('');
const nearbyDates = ref(false);
const bookingMode = ref<'fare' | 'miles'>('fare');
const upgradeWithMiles = ref(false);
const cabinClasses: { value: CabinClass; label: string }[] = [
    { value: 'economy', label: '일반석' },
    { value: 'prestige', label: '프레스티지석' },
    { value: 'first', label: '일등석' },
];
const cabinLabel = computed(() => cabinClasses.find((item) => item.value === form.cabin)?.label || '일반석');
const selectedRegion = ref(0);
const regions = ['대한민국', '동북아시아', '동남아시아 / 서남아시아', '미주', '유럽', '대양주'];
const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
watch(
    () => store.draft.search,
    (search) => {
        Object.assign(form, search);
        error.value = '';
    },
);
const calendarMonths = computed(() => {
    const base = new Date(`${form.departure || dateAfter(0)}T12:00:00`);
    const first = new Date(base.getFullYear(), base.getMonth(), 1);
    return [0, 1].map((offset) => {
        const current = new Date(first.getFullYear(), first.getMonth() + offset, 1);
        const year = current.getFullYear();
        const month = current.getMonth();
        const lastDay = new Date(year, month + 1, 0).getDate();
        const days: (string | null)[] = Array(current.getDay()).fill(null);
        for (let day = 1; day <= lastDay; day += 1) {
            days.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
        }
        return { key: `${year}-${month}`, year, month, days };
    });
});
const filteredAirports = computed(() => {
    const codes = [
        ['ICN', 'GMP', 'CJU'],
        ['NRT'],
        ['BKK'],
        ['LAX'],
        ['CDG'],
        [],
    ][selectedRegion.value];
    return airports.filter((item) => codes?.includes(item.value));
});
const promotions = [
    { title: '통합 후 마일리지 제도, 미리 확인해 보세요', image: '260915_mileage_Main_banner_814x460.jpg', to: '/my-page' },
    { title: '지상만큼 빠른 초고속 스타링크 와이파이를 무료로 경험하세요', image: 'Starlink_Main_banner_814x460.jpg', to: '/travel-guide' },
    { title: '대한항공 기프트카드로 여행을 선물하세요', image: 'giftcard-autumn.jpg', to: '/payment' },
    { title: '1천원당 최대 5마일 적립에 항공권 최대 20만원 할인까지', image: '(WEB_FINAL) hyundaicard_banner.jpg', to: '/payment' },
    { title: '대한항공의 새로워진 온라인 서비스를 한눈에', image: 'card_banner_whatsnew.jpg', to: '/travel-guide' },
];
const notices = [
    { title: '일부 고객 개인정보(예약번호) 유출 안내', date: '2026년 10월 23일' },
    { title: '대한항공-아시아나항공 통합에 따른 항공편명 변경 및 항공권 예약정보 이관', date: '2026년 09월 14일' },
    { title: '대한항공 중앙매표소 이전', date: '2026년 10월 30일' },
    { title: '캐시 앤 마일즈 서비스 확대', date: '2026년 10월 29일' },
];
const experiences = [
    { label: '이벤트', image: 'gift.png', to: '/travel-guide' },
    { label: '대한항공카드', image: 'credit-card.png', to: '/payment' },
    { label: '기프트카드', image: 'gift-card.png', to: '/payment' },
    { label: '호텔', image: 'hotel.png', to: '/travel-guide' },
    { label: '렌터카', image: 'car.png', to: '/travel-guide' },
    { label: '기내 면세점', image: 'inflight-duty-free.png', to: '/travel-guide' },
    { label: '여행자 보험', image: 'travel-insurance.png', to: '/travel-guide' },
    { label: '여행 상품', image: 'travel-packages.png', to: '/travel-guide' },
];
function swap() {
    [form.from, form.to] = [form.to, form.from];
}
function togglePanel(panel: 'from' | 'to' | 'dates' | 'travelers' | 'class') {
    if (activePanel.value === panel) {
        closePanel();
        return;
    }
    activePanel.value = panel;
    nextTick(() => document.querySelector<HTMLButtonElement>('.korean-search-panel [data-panel-close]')?.focus());
}
function closePanel(advance = false) {
    const panel = activePanel.value;
    if (!panel) return;
    activePanel.value = '';
    const currentTarget = { from: 'departure-airport', to: 'arrival-airport', dates: 'departure-date', travelers: 'travelers', class: 'cabin-class' }[panel];
    const nextTarget = { from: 'arrival-airport', to: 'departure-date', dates: 'travelers', travelers: 'cabin-class', class: 'search-submit' }[panel];
    nextTick(() => document.getElementById(advance ? nextTarget : currentTarget)?.focus());
}
function selectCabinClass(value: CabinClass) {
    form.cabin = value;
    panelAnnouncement.value = `${cabinClasses.find((item) => item.value === value)?.label}이 선택되었습니다.`;
    closePanel(true);
}
function selectAirport(code: string) {
    const panel = activePanel.value;
    if (activePanel.value === 'from') form.from = code as AirportCode;
    if (activePanel.value === 'to') form.to = code as AirportCode;
    panelAnnouncement.value = `${airport(code as AirportCode).city} ${airport(code as AirportCode).name}이 ${panel === 'from' ? '출발지' : '도착지'}로 선택되었습니다.`;
    closePanel(true);
}
function shortDate(value: string) {
    if (!value) return '날짜 선택';
    const [, month, day] = value.split('-');
    return `${Number(month)}월 ${Number(day)}일`;
}
function fullDate(value: string) {
    const date = new Date(`${value}T12:00:00`);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${weekDays[date.getDay()]}요일`;
}
function selectDate(value: string) {
    if (form.trip === 'oneway') {
        form.departure = value;
        panelAnnouncement.value = `${fullDate(value)} 출발일이 선택되었습니다.`;
        closePanel(true);
        return;
    }
    if (!form.departure || form.returning || value <= form.departure) {
        form.departure = value;
        form.returning = '';
        return;
    }
    form.returning = value;
    panelAnnouncement.value = `${fullDate(form.departure)} 출발, ${fullDate(value)} 귀국 일정이 선택되었습니다.`;
    closePanel(true);
}
function inRange(value: string | null) {
    return Boolean(value && form.departure && form.returning && value > form.departure && value < form.returning);
}
function changeAdults(amount: number) {
    form.adults = Math.min(2, Math.max(1, form.adults + amount));
    panelAnnouncement.value = `성인 ${form.adults}명으로 변경되었습니다.`;
}
async function submit() {
    store.paymentMethod = bookingMode.value === 'miles' ? 'miles' : 'card';
    error.value = store.search(form);
    if (error.value) {
        await nextTick();
        document.getElementById('search-error')?.focus();
        return;
    }
    await navigateTo('/flights');
}
</script>
