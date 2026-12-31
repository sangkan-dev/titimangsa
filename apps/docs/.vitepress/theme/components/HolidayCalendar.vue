<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  AVAILABLE_YEARS,
  LATEST_YEAR,
  MONTH_NAMES_ID,
  WEEKDAY_SHORT_ID,
  buildMonthCells,
  countByType,
  findLongWeekends,
  formatDateLongId,
  formatDateShortId,
  getDatasetByYear,
  type HolidayItem,
} from "../data/datasets";

const props = withDefaults(
  defineProps<{
    initialYear?: number;
  }>(),
  {
    initialYear: LATEST_YEAR,
  },
);

const selectedYear = ref<number>(
  AVAILABLE_YEARS.includes(props.initialYear) ? props.initialYear : LATEST_YEAR,
);
const filterType = ref<"all" | "national_holiday" | "collective_leave">("all");
const viewMode = ref<"calendar" | "list">("calendar");

const dataset = computed(
  () => getDatasetByYear(selectedYear.value) ?? getDatasetByYear(LATEST_YEAR)!,
);

const counts = computed(() => countByType(dataset.value));

const filteredHolidays = computed(() => {
  if (filterType.value === "all") return dataset.value.holidays;
  return dataset.value.holidays.filter((h) => h.type === filterType.value);
});

const holidayMap = computed(() => {
  const map = new Map<string, HolidayItem[]>();
  for (const h of filteredHolidays.value) {
    const existing = map.get(h.date) ?? [];
    existing.push(h);
    map.set(h.date, existing);
  }
  return map;
});

const months = computed(() =>
  MONTH_NAMES_ID.map((name, index) => {
    const cells = buildMonthCells(selectedYear.value, index, holidayMap.value);
    const monthPrefix = `${selectedYear.value}-${String(index + 1).padStart(2, "0")}`;
    const holidays = filteredHolidays.value.filter((h) =>
      h.date.startsWith(monthPrefix),
    );
    return {
      index,
      name,
      cells,
      holidays,
    };
  }),
);

const longWeekends = computed(() =>
  findLongWeekends(dataset.value, filterType.value !== "national_holiday"),
);

const selectedDate = ref<string>(
  dataset.value.holidays[0]?.date ?? `${selectedYear.value}-01-01`,
);

watch(selectedYear, () => {
  selectedDate.value =
    dataset.value.holidays[0]?.date ?? `${selectedYear.value}-01-01`;
});

const selectedHolidays = computed(
  () => holidayMap.value.get(selectedDate.value) ?? [],
);

const selectedSources = computed(() => {
  const ids = new Set(
    selectedHolidays.value.flatMap((holiday) => holiday.sourceIds),
  );
  return dataset.value.sources.filter((s) => ids.has(s.id));
});

function selectDate(iso: string) {
  selectedDate.value = iso;
}

function cellTypeClass(holidays: HolidayItem[]): string {
  if (holidays.length === 0) return "";
  if (holidays.some((h) => h.type === "national_holiday")) {
    return "is-national";
  }
  return "is-collective";
}

function holidayBadgeLabel(type: HolidayItem["type"]): string {
  return type === "national_holiday" ? "Libur Nasional" : "Cuti Bersama";
}

function dayNumberFromIso(iso: string): string {
  return String(Number(iso.slice(8, 10)));
}
</script>

<template>
  <div class="tm-cal">
    <div class="tm-cal-toolbar">
      <div class="tm-cal-years" role="group" aria-label="Pilih tahun kalender">
        <button
          v-for="year in AVAILABLE_YEARS"
          :key="year"
          type="button"
          class="tm-year-btn"
          :class="{ 'is-active': selectedYear === year }"
          :aria-pressed="selectedYear === year"
          @click="selectedYear = year"
        >
          {{ year }}
        </button>
      </div>

      <div
        class="tm-cal-filters"
        role="group"
        aria-label="Filter jenis hari libur"
      >
        <button
          type="button"
          class="tm-filter-pill"
          :class="{ 'is-active': filterType === 'all' }"
          :aria-pressed="filterType === 'all'"
          @click="filterType = 'all'"
        >
          Semua
          <span class="tm-pill-count">{{ dataset.holidays.length }}</span>
        </button>
        <button
          type="button"
          class="tm-filter-pill is-national-pill"
          :class="{ 'is-active': filterType === 'national_holiday' }"
          :aria-pressed="filterType === 'national_holiday'"
          @click="filterType = 'national_holiday'"
        >
          <span class="tm-dot is-national" aria-hidden="true" />
          Libur Nasional
          <span class="tm-pill-count">{{ counts.nationalHolidayCount }}</span>
        </button>
        <button
          type="button"
          class="tm-filter-pill is-collective-pill"
          :class="{ 'is-active': filterType === 'collective_leave' }"
          :aria-pressed="filterType === 'collective_leave'"
          @click="filterType = 'collective_leave'"
        >
          <span class="tm-dot is-collective" aria-hidden="true" />
          Cuti Bersama
          <span class="tm-pill-count">{{ counts.collectiveLeaveCount }}</span>
        </button>
      </div>

      <div class="tm-cal-views" role="group" aria-label="Mode tampilan">
        <button
          type="button"
          class="tm-view-btn"
          :class="{ 'is-active': viewMode === 'calendar' }"
          :aria-pressed="viewMode === 'calendar'"
          @click="viewMode = 'calendar'"
        >
          Kalender 12 Bulan
        </button>
        <button
          type="button"
          class="tm-view-btn"
          :class="{ 'is-active': viewMode === 'list' }"
          :aria-pressed="viewMode === 'list'"
          @click="viewMode = 'list'"
        >
          Daftar &amp; Long Weekend
        </button>
      </div>
    </div>

    <div class="tm-cal-inspector" aria-live="polite">
      <div class="tm-inspector-main">
        <div class="tm-inspector-date">
          {{ formatDateLongId(selectedDate) }}
        </div>
        <div v-if="selectedHolidays.length > 0" class="tm-inspector-items">
          <div
            v-for="item in selectedHolidays"
            :key="`${item.date}-${item.type}-${item.localName}`"
            class="tm-inspector-item"
          >
            <span
              class="tm-type-badge"
              :class="
                item.type === 'national_holiday'
                  ? 'is-national'
                  : 'is-collective'
              "
            >
              <span
                class="tm-dot"
                :class="
                  item.type === 'national_holiday'
                    ? 'is-national'
                    : 'is-collective'
                "
                aria-hidden="true"
              />
              {{ holidayBadgeLabel(item.type) }}
            </span>
            <strong class="tm-inspector-title">{{ item.localName }}</strong>
            <span class="tm-inspector-en">{{ item.name }}</span>
          </div>
        </div>
        <p v-else class="tm-inspector-empty">
          Tidak ada hari libur nasional atau cuti bersama pada tanggal ini. Klik
          tanggal bertanda di kalender untuk melihat detail dan sumber SKB.
        </p>
      </div>

      <div v-if="selectedSources.length > 0" class="tm-inspector-sources">
        <span class="tm-inspector-source-label">Sumber resmi</span>
        <a
          v-for="src in selectedSources"
          :key="src.id"
          :href="src.url"
          target="_blank"
          rel="noopener noreferrer"
          class="tm-source-link"
        >
          {{ src.publisher }} ({{ src.publishedAt.slice(0, 4) }}) ↗
        </a>
      </div>
    </div>

    <div v-if="viewMode === 'calendar'" class="tm-months-grid">
      <section
        v-for="month in months"
        :key="`${selectedYear}-${month.index}`"
        class="tm-month-card"
        :aria-label="`${month.name} ${selectedYear}`"
      >
        <header class="tm-month-header">
          <h3 class="tm-month-title">{{ month.name }}</h3>
          <span v-if="month.holidays.length > 0" class="tm-month-count">
            {{ month.holidays.length }} libur
          </span>
        </header>

        <div class="tm-weekdays" aria-hidden="true">
          <span
            v-for="(wd, idx) in WEEKDAY_SHORT_ID"
            :key="wd"
            class="tm-weekday"
            :class="{ 'is-weekend-col': idx >= 5 }"
          >
            {{ wd }}
          </span>
        </div>

        <div class="tm-days-grid">
          <template v-for="cell in month.cells" :key="cell.iso">
            <span
              v-if="!cell.inMonth"
              class="tm-day-empty"
              aria-hidden="true"
            />
            <button
              v-else
              type="button"
              class="tm-day-cell"
              :class="[
                cellTypeClass(cell.holidays),
                {
                  'is-weekend': cell.isWeekend && cell.holidays.length === 0,
                  'is-selected': selectedDate === cell.iso,
                },
              ]"
              :aria-label="
                cell.holidays.length > 0
                  ? `${formatDateLongId(cell.iso)}: ${cell.holidays.map((h) => h.localName).join(', ')}`
                  : formatDateLongId(cell.iso)
              "
              :aria-pressed="selectedDate === cell.iso"
              @click="selectDate(cell.iso)"
            >
              <span class="tm-day-num">{{ cell.dayNumber }}</span>
              <span
                v-if="cell.holidays.length > 0"
                class="tm-day-marker"
                :class="cellTypeClass(cell.holidays)"
                aria-hidden="true"
              />
            </button>
          </template>
        </div>

        <ul v-if="month.holidays.length > 0" class="tm-month-list">
          <li
            v-for="h in month.holidays"
            :key="`${h.date}-${h.type}-${h.localName}`"
            class="tm-month-list-item"
          >
            <button
              type="button"
              class="tm-month-list-btn"
              :class="{ 'is-selected': selectedDate === h.date }"
              @click="selectDate(h.date)"
            >
              <span
                class="tm-month-list-date"
                :class="
                  h.type === 'national_holiday'
                    ? 'is-national'
                    : 'is-collective'
                "
              >
                {{ dayNumberFromIso(h.date) }}
              </span>
              <span class="tm-month-list-name">{{ h.localName }}</span>
            </button>
          </li>
        </ul>
        <p v-else class="tm-month-none">
          Tidak ada tanggal merah di bulan ini.
        </p>
      </section>
    </div>

    <div v-else class="tm-list-view">
      <section
        v-if="longWeekends.length > 0"
        class="tm-lw-section"
        aria-label="Daftar libur panjang"
      >
        <div class="tm-lw-head">
          <h3>Libur Panjang {{ selectedYear }} (3 hari atau lebih)</h3>
          <p>
            Otomatis dihitung dari gabungan akhir pekan (Sabtu–Minggu), libur
            nasional{{
              filterType === "national_holiday" ? "" : ", dan cuti bersama"
            }}.
          </p>
        </div>
        <div class="tm-lw-grid">
          <article
            v-for="lw in longWeekends"
            :key="`${lw.startDate}-${lw.endDate}`"
            class="tm-lw-card"
          >
            <div class="tm-lw-top">
              <span class="tm-lw-days">{{ lw.totalDays }} hari</span>
              <span class="tm-lw-range">
                {{ formatDateShortId(lw.startDate) }} –
                {{ formatDateShortId(lw.endDate) }}
              </span>
            </div>
            <p class="tm-lw-names">
              {{
                [...new Set(lw.holidays.map((h) => h.localName))].join(" · ")
              }}
            </p>
          </article>
        </div>
      </section>

      <section class="tm-table-section" aria-label="Daftar lengkap hari libur">
        <h3 class="tm-table-heading">
          Daftar Lengkap {{ selectedYear }} ({{ filteredHolidays.length }} hari)
        </h3>
        <div class="tm-holiday-rows">
          <button
            v-for="h in filteredHolidays"
            :key="`${h.date}-${h.type}-${h.localName}`"
            type="button"
            class="tm-holiday-row"
            :class="{ 'is-selected': selectedDate === h.date }"
            @click="selectDate(h.date)"
          >
            <span class="tm-row-date">{{ h.date }}</span>
            <span class="tm-row-day">{{ h.localDay }}</span>
            <span class="tm-row-name">
              <strong>{{ h.localName }}</strong>
              <span class="tm-row-en">{{ h.name }}</span>
            </span>
            <span
              class="tm-type-badge"
              :class="
                h.type === 'national_holiday' ? 'is-national' : 'is-collective'
              "
            >
              {{ holidayBadgeLabel(h.type) }}
            </span>
          </button>
        </div>
      </section>
    </div>

    <div class="tm-cal-footnote">
      <span>
        Dataset {{ dataset.year }} · revisi {{ dataset.revision }} · status
        <code>{{ dataset.status }}</code> · diperbarui {{ dataset.updatedAt }}
      </span>
      <div class="tm-cal-footnote-links">
        <a
          v-for="src in dataset.sources"
          :key="src.id"
          :href="src.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ src.publisher }} ↗
        </a>
      </div>
    </div>
  </div>
</template>
