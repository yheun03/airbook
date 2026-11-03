<template>
    <div class="airline-page airline-page--baggage">
        <header class="airline-addon-heading">
            <h1>초과 수하물</h1>
            <AppButton to="/my-booking" unstyled>돌아가기</AppButton>
        </header>

        <div class="airline-baggage-purchase">
            <section v-for="(flight, index) in serviceFlights" :key="flight.id" class="airline-baggage-journey">
                <button type="button" class="airline-baggage-journey__heading"
                    :aria-expanded="expanded.includes(flight.id)" @click="toggle(flight.id)">
                    <span>여정 {{ index + 1 }} / {{ serviceFlights.length }}</span>
                    <strong><small>출발지</small> {{ flight.from }}</strong>
                    <i aria-hidden="true">→</i>
                    <strong><small>도착지</small> {{ flight.to }}</strong>
                    <b aria-hidden="true">⌄</b>
                </button>

                <div v-if="expanded.includes(flight.id)" class="airline-baggage-journey__content">
                    <div class="airline-baggage-flight">
                        <div><span>출발지</span><strong>{{ airport(flight.from).city }}</strong></div>
                        <div><span>대한항공 운항</span><strong>{{ flight.number }}</strong><small>{{ flight.aircraft
                                }}</small></div>
                        <div><span>좌석 등급</span><strong>{{ cabinLabel(flight.cabin) }} 스탠다드</strong></div>
                        <div><span>출발일</span><strong>{{ flight.date }} {{ flight.departure }}</strong></div>
                        <div><span>도착지</span><strong>{{ airport(flight.to).city }}</strong></div>
                    </div>

                    <article class="airline-baggage-passenger">
                        <label>
                            <input v-model="selected[flight.id]" type="checkbox" />
                            <strong>{{ passengerName }}</strong>
                            <span>스카이패스 클럽 · TEMP0000000000</span>
                        </label>
                        <div class="airline-baggage-allowance">
                            <section>
                                <h2>무료 제공 수하물</h2>
                                <span>기본</span>
                                <strong>23kg × 2개</strong>
                            </section>
                            <section>
                                <h2>초과 수하물</h2>
                                <span>추가 구매</span>
                                <div class="airline-baggage-counter">
                                    <button type="button" :disabled="quantity[flight.id] === 0"
                                        :aria-label="`${passengerName} 초과 수하물 1개 줄이기`"
                                        @click="changeQuantity(flight.id, -1)">−</button>
                                    <strong>{{ quantity[flight.id] }}개</strong>
                                    <button type="button" :disabled="quantity[flight.id] === 3"
                                        :aria-label="`${passengerName} 초과 수하물 1개 늘리기`"
                                        @click="changeQuantity(flight.id, 1)">＋</button>
                                </div>
                            </section>
                        </div>
                    </article>
                </div>
            </section>

            <div class="airline-baggage-actions">
                <AppButton to="/my-booking">이전</AppButton>
                <div><span>예상 금액</span><strong>{{ money(total) }} 원</strong></div>
                <AppButton variant="fill" tone="primary" @click="calculated = true">계산하기</AppButton>
            </div>
            <p v-if="calculated" class="airline__notice" role="status">초과 수하물 예상 금액이 계산되었습니다. 실제 구매는 발생하지 않습니다.</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useOnairStore } from '~/stores/onair';
import { airport, flightsFor, money } from '~/utils/onair';
import type { CabinClass, Flight } from '~/types/onair';

definePageMeta({ layout: 'airline' });
useHead({ title: '초과 수하물' });
const store = useOnairStore();
const serviceFlights = computed(() => {
    if (store.booking?.flights.length) return store.booking.flights;
    if (store.draft.flights.length) return store.draft.flights;
    return [flightsFor(store.draft.search, 'outbound', 'standard')[0], flightsFor(store.draft.search, 'inbound', 'standard')[0]].filter((flight): flight is Flight => Boolean(flight));
});
const passengerName = computed(() => {
    const passenger = store.booking?.passengers[0] || store.draft.passengers[0];
    return passenger?.lastName && passenger?.firstName ? `${passenger.lastName} ${passenger.firstName}`.toUpperCase() : 'TEMP USER';
});
const expanded = ref<string[]>([]);
const selected = reactive<Record<string, boolean>>({});
const quantity = reactive<Record<string, number>>({});
const calculated = ref(false);
const total = computed(() => serviceFlights.value.reduce((sum, flight) => sum + (selected[flight.id] ? (quantity[flight.id] || 0) * 200000 : 0), 0));
const cabinLabel = (cabin: CabinClass) => ({ economy: '일반석', prestige: '프레스티지석', first: '일등석' })[cabin];
function toggle(id: string) {
    expanded.value = expanded.value.includes(id) ? expanded.value.filter((item) => item !== id) : [...expanded.value, id];
}
function changeQuantity(id: string, amount: number) {
    quantity[id] = Math.max(0, Math.min(3, (quantity[id] || 0) + amount));
    selected[id] = quantity[id] > 0;
    calculated.value = false;
}
watch(serviceFlights, (flights) => {
    expanded.value = flights.map((flight) => flight.id);
    flights.forEach((flight) => {
        selected[flight.id] ??= false;
        quantity[flight.id] ??= 0;
    });
}, { immediate: true });
</script>
