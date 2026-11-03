<template>
    <div class="airline-page airline-page--passengers">
        <header class="airline-page__heading">
            <p class="airline__eyebrow">02 / THE TRAVELER</p>
            <h1>{{ t('onair.passengers') }}</h1>
            <p>{{ t('onair.passengerDesc') }}</p>
        </header>
        <div class="airline__columns">
            <form class="airline__stack" novalidate @submit.prevent="next">
                <section class="airline-payment-journey" aria-labelledby="passenger-journey-title">
                    <div class="airline__toolbar">
                        <h2 id="passenger-journey-title">여정 정보</h2>
                        <button type="button">여정 공유</button>
                    </div>
                    <article v-for="flight in store.draft.flights" :key="flight.id">
                        <span>{{ flight.segment === 'outbound' ? '가는 편' : '오는 편' }}</span>
                        <div>
                            <strong>{{ flight.from }} {{ airport(flight.from).city }} → {{ flight.to }} {{
                                airport(flight.to).city }}</strong>
                            <p>{{ flight.date }} · {{ flight.departure }}~{{ flight.arrival }} · {{ flight.number }}</p>
                        </div>
                        <small>{{ cabinName(flight.cabin) }} 스탠다드</small>
                    </article>
                </section>
                <div class="airline__member">
                    <div>
                        <span class="airline__eyebrow">{{ t('onair.member') }}</span>
                        <p>{{ t('onair.privacy') }}</p>
                    </div>
                    <AppButton tone="primary" variant="soft" @click="store.fillPassengers()">{{ t('onair.loadDemo') }} ↗
                    </AppButton>
                </div>
                <section v-for="(passenger, index) in store.draft.passengers" :key="passenger.id"
                    class="airline__panel airline__stack korean-passenger-card">
                    <h2>
                        {{ t('onair.passenger') }} {{ String(index + 1).padStart(2, '0') }}
                        <small>/ {{ t('onair.adults') }}</small>
                    </h2>
                    <div class="airline__form-grid">
                        <AppInput v-model="passenger.lastName" :id="`last-${passenger.id}`" :label="t('onair.lastName')"
                            placeholder="USER" autocomplete="off" :state="error === 'nameError' ? 'error' : null"
                            :hint="error === 'nameError' ? t('onair.nameError') : ''" />
                        <AppInput v-model="passenger.firstName" :id="`first-${passenger.id}`"
                            :label="t('onair.firstName')" placeholder="TEMP" autocomplete="off"
                            :state="error === 'nameError' ? 'error' : null"
                            :hint="error === 'nameError' ? t('onair.nameError') : ''" />
                        <AppInput v-model="passenger.birth" :id="`birth-${passenger.id}`" :label="t('onair.birth')"
                            type="date" :state="error === 'birthError' ? 'error' : null"
                            :hint="error === 'birthError' ? t('onair.birthError') : ''" />
                    </div>
                </section>
                <section class="airline__panel airline__stack korean-passenger-card korean-passenger-card--contact">
                    <h2>{{ t('onair.contact') }}</h2>
                    <div class="airline__form-grid">
                        <AppInput v-model="store.draft.contact.email" id="contact-email" :label="t('onair.email')"
                            type="email" placeholder="temp-passenger@example.invalid"
                            :state="error === 'contactError' ? 'error' : null"
                            :hint="error === 'contactError' ? t('onair.contactError') : ''" />
                        <AppInput v-model="store.draft.contact.phone" id="contact-phone" :label="t('onair.phone')"
                            type="tel" placeholder="01000000000" :state="error === 'contactError' ? 'error' : null"
                            :hint="error === 'contactError' ? t('onair.contactError') : ''" />
                    </div>
                </section>
                <p v-if="error" id="passenger-error" class="airline__error" role="alert" tabindex="-1">{{
                    t(`onair.${error}`) }}</p>
                <div class="airline__actions">
                    <AppButton to="/flights">{{ t('onair.back') }}</AppButton>
                    <AppButton type="submit" variant="fill" tone="primary" size="lg">{{ t('onair.payment') }} →
                    </AppButton>
                </div>
            </form>
            <OnairSummary />
        </div>
    </div>
</template>

<script setup lang="ts">
import { useOnairStore } from '~/stores/onair';
import { airport } from '~/utils/onair';
import type { CabinClass } from '~/types/onair';

definePageMeta({ layout: 'airline' });
useHead({ title: '탑승객 정보' });
const store = useOnairStore();
const { t } = useI18nText();
const error = ref('');
const cabinName = (cabin: CabinClass) => ({ economy: '일반석', prestige: '프레스티지석', first: '일등석' })[cabin];
async function next() {
    error.value = store.passengersError;
    store.persist();
    if (error.value) {
        await nextTick();
        document.getElementById('passenger-error')?.focus();
        return;
    }
    await navigateTo('/payment');
}
</script>
