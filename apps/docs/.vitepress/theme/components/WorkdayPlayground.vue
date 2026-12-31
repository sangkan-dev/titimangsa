<script setup lang="ts">
import { computed, ref } from "vue";
import {
  calcAddWorkdays,
  calcDiffWorkdays,
  formatDateLongId,
  isDateWorkday,
  type WeekdayKey,
} from "../data/datasets";

const mode = ref<"check" | "add" | "diff">("add");
const checkDate = ref("2027-03-09");
const addStartDate = ref("2027-03-05");
const addDays = ref(5);
const diffStartDate = ref("2027-03-01");
const diffEndDate = ref("2027-03-31");
const includeCollectiveLeave = ref(true);
const weekendPreset = ref<"sat,sun" | "sun" | "fri,sat">("sat,sun");
const copied = ref(false);

const weekendKeys = computed<WeekdayKey[]>(
  () => weekendPreset.value.split(",") as WeekdayKey[],
);

const checkResult = computed(() =>
  isDateWorkday(checkDate.value, {
    includeCollectiveLeave: includeCollectiveLeave.value,
    weekend: weekendKeys.value,
  }),
);

const addResult = computed(() =>
  calcAddWorkdays(addStartDate.value, Number(addDays.value), {
    includeCollectiveLeave: includeCollectiveLeave.value,
    weekend: weekendKeys.value,
  }),
);

const diffResult = computed(() =>
  calcDiffWorkdays(diffStartDate.value, diffEndDate.value, {
    includeCollectiveLeave: includeCollectiveLeave.value,
    weekend: weekendKeys.value,
    inclusive: true,
  }),
);

const apiUrl = computed(() => {
  const base = "https://titimangsa.sangkan.dev/v1";
  const params = new URLSearchParams();
  if (mode.value === "check") {
    params.set("date", checkDate.value);
  } else if (mode.value === "add") {
    params.set("date", addStartDate.value);
    params.set("days", String(addDays.value));
  } else {
    params.set("start", diffStartDate.value);
    params.set("end", diffEndDate.value);
  }
  if (!includeCollectiveLeave.value) {
    params.set("includeCollectiveLeave", "false");
  }
  if (weekendPreset.value !== "sat,sun") {
    params.set("weekend", weekendPreset.value);
  }
  const path =
    mode.value === "check"
      ? "workdays/check"
      : mode.value === "add"
        ? "workdays/add"
        : "workdays/diff";
  return `${base}/${path}?${params.toString()}`;
});

const curlCommand = computed(() => `curl "${apiUrl.value}"`);

async function copyCurl() {
  try {
    await navigator.clipboard.writeText(curlCommand.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="tm-play">
    <div class="tm-play-tabs" role="tablist" aria-label="Pilih mode simulasi">
      <button
        type="button"
        role="tab"
        class="tm-play-tab"
        :class="{ 'is-active': mode === 'add' }"
        :aria-selected="mode === 'add'"
        @click="mode = 'add'"
      >
        Tambah Hari Kerja
      </button>
      <button
        type="button"
        role="tab"
        class="tm-play-tab"
        :class="{ 'is-active': mode === 'check' }"
        :aria-selected="mode === 'check'"
        @click="mode = 'check'"
      >
        Cek Tanggal
      </button>
      <button
        type="button"
        role="tab"
        class="tm-play-tab"
        :class="{ 'is-active': mode === 'diff' }"
        :aria-selected="mode === 'diff'"
        @click="mode = 'diff'"
      >
        Hitung Rentang
      </button>
    </div>

    <div class="tm-play-grid">
      <div class="tm-play-form">
        <div v-if="mode === 'add'" class="tm-form-row">
          <label class="tm-field">
            <span>Tanggal mulai</span>
            <input
              v-model="addStartDate"
              type="date"
              min="2025-01-01"
              max="2027-12-31"
            />
          </label>
          <label class="tm-field">
            <span>Tambah hari kerja</span>
            <input v-model.number="addDays" type="number" min="1" max="365" />
          </label>
        </div>

        <div v-else-if="mode === 'check'" class="tm-form-row">
          <label class="tm-field">
            <span>Tanggal yang dicek</span>
            <input
              v-model="checkDate"
              type="date"
              min="2025-01-01"
              max="2027-12-31"
            />
          </label>
        </div>

        <div v-else class="tm-form-row">
          <label class="tm-field">
            <span>Tanggal mulai</span>
            <input
              v-model="diffStartDate"
              type="date"
              min="2025-01-01"
              max="2027-12-31"
            />
          </label>
          <label class="tm-field">
            <span>Tanggal akhir</span>
            <input
              v-model="diffEndDate"
              type="date"
              min="2025-01-01"
              max="2027-12-31"
            />
          </label>
        </div>

        <div class="tm-form-options">
          <label class="tm-field">
            <span>Akhir pekan</span>
            <select v-model="weekendPreset">
              <option value="sat,sun">Sabtu &amp; Minggu (default)</option>
              <option value="sun">Minggu saja (6 hari kerja)</option>
              <option value="fri,sat">Jumat &amp; Sabtu</option>
            </select>
          </label>

          <label class="tm-checkbox">
            <input v-model="includeCollectiveLeave" type="checkbox" />
            <span>Cuti bersama dihitung libur</span>
          </label>
        </div>
      </div>

      <div class="tm-play-result" aria-live="polite">
        <template v-if="mode === 'add'">
          <span class="tm-result-label">Jatuh tempo / hasil</span>
          <template v-if="addResult.resultDate">
            <div class="tm-result-big">
              {{ formatDateLongId(addResult.resultDate) }}
            </div>
            <p class="tm-result-sub">
              {{ addDays }} hari kerja setelah
              {{ formatDateLongId(addStartDate) }}
              (tanggal mulai tidak ikut dihitung).
            </p>
          </template>
          <p v-else class="tm-result-error">{{ addResult.error }}</p>
        </template>

        <template v-else-if="mode === 'check'">
          <span class="tm-result-label">Status tanggal</span>
          <template v-if="checkResult.valid && checkResult.available">
            <div class="tm-result-big">
              {{ checkResult.isWorkday ? "Hari Kerja" : "Bukan Hari Kerja" }}
            </div>
            <p class="tm-result-sub">
              {{ formatDateLongId(checkDate) }} ·
              <template v-if="checkResult.holidays.length > 0">
                {{ checkResult.holidays.map((h) => h.localName).join(", ") }}
              </template>
              <template v-else-if="checkResult.isWeekend">
                Akhir pekan
              </template>
              <template v-else> Hari kerja normal </template>
            </p>
          </template>
          <p v-else class="tm-result-error">
            Pilih tanggal antara 2025 sampai 2027.
          </p>
        </template>

        <template v-else>
          <span class="tm-result-label">Ringkasan rentang (inklusif)</span>
          <template v-if="diffResult.workdayCount !== undefined">
            <div class="tm-result-big">
              {{ diffResult.workdayCount }} hari kerja
            </div>
            <p class="tm-result-sub">
              Dari total {{ diffResult.totalDays }} hari kalender:
              {{ diffResult.holidayCount }} hari libur/cuti bersama dan
              {{ diffResult.weekendCount }} hari akhir pekan.
            </p>
          </template>
          <p v-else class="tm-result-error">{{ diffResult.error }}</p>
        </template>

        <div class="tm-curl-box">
          <code>{{ curlCommand }}</code>
          <button type="button" class="tm-copy-btn" @click="copyCurl">
            {{ copied ? "Tersalin" : "Salin" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
