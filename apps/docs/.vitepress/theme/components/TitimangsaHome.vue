<script setup lang="ts">
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import {
  AVAILABLE_YEARS,
  DATASETS,
  LATEST_YEAR,
  countByType,
  findLongWeekends,
  formatDateShortId,
  getDatasetByYear,
} from "../data/datasets";
import HolidayCalendar from "./HolidayCalendar.vue";
import WorkdayPlayground from "./WorkdayPlayground.vue";

const latestDataset = computed(() => getDatasetByYear(LATEST_YEAR)!);
const latestCounts = computed(() => countByType(latestDataset.value));
const topLongWeekends = computed(() =>
  findLongWeekends(latestDataset.value, true)
    .sort((a, b) => b.totalDays - a.totalDays)
    .slice(0, 3),
);

const copiedKey = ref<string | null>(null);

const curlSnippet = `curl "https://titimangsa.sangkan.dev/v1/holidays?year=2027"`;
const npmSnippet = `import { addWorkdays, checkWorkday, getHolidays } from "@sangkan-dev/titimangsa";

const libur2027 = getHolidays(2027, { type: "national_holiday" });
const cek = checkWorkday("2027-03-09"); // false (Cuti Bersama Idulfitri)
const jatuhTempo = addWorkdays("2027-03-05", 5); // 2027-03-22`;

async function copySnippet(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copiedKey.value = key;
    setTimeout(() => {
      copiedKey.value = null;
    }, 1800);
  } catch {
    copiedKey.value = null;
  }
}
</script>

<template>
  <div class="tm-page">
    <section class="tm-hero">
      <div class="tm-container tm-hero-grid">
        <div class="tm-hero-copy">
          <div class="tm-hero-kicker">
            Dataset {{ AVAILABLE_YEARS[0] }}–{{ LATEST_YEAR }} · SKB 3 Menteri
          </div>
          <h1 class="tm-hero-title">
            Kalender libur nasional dan API hari kerja Indonesia.
          </h1>
          <p class="tm-hero-lead">
            Lihat tanggal merah dan cuti bersama langsung di sini, atau
            hubungkan aplikasi payroll, SLA, dan penjadwalan lewat REST API
            tanpa autentikasi dan package npm.
          </p>

          <div class="tm-hero-actions">
            <a href="#kalender" class="tm-btn tm-btn-primary">
              Lihat Kalender {{ LATEST_YEAR }}
            </a>
            <a
              :href="withBase('/guide/api-reference')"
              class="tm-btn tm-btn-secondary"
            >
              Dokumentasi API
            </a>
          </div>

          <dl class="tm-hero-facts">
            <div>
              <dt>Tahun tersedia</dt>
              <dd>{{ AVAILABLE_YEARS.join(", ") }}</dd>
            </div>
            <div>
              <dt>Endpoint publik</dt>
              <dd><code>titimangsa.sangkan.dev/v1</code></dd>
            </div>
            <div>
              <dt>Sumber utama</dt>
              <dd>SKB 3 Menteri (publik)</dd>
            </div>
          </dl>
        </div>

        <aside class="tm-hero-card" aria-label="Ringkasan kalender 2027">
          <div class="tm-hero-card-head">
            <div>
              <span class="tm-card-label">Ringkasan {{ LATEST_YEAR }}</span>
              <h2 class="tm-card-title">
                {{ latestDataset.holidays.length }} Hari Libur Resmi
              </h2>
            </div>
            <span class="tm-status-chip">Terverifikasi SKB</span>
          </div>

          <div class="tm-stat-pair">
            <div class="tm-stat-box is-national">
              <strong>{{ latestCounts.nationalHolidayCount }}</strong>
              <span>Libur Nasional</span>
            </div>
            <div class="tm-stat-box is-collective">
              <strong>{{ latestCounts.collectiveLeaveCount }}</strong>
              <span>Cuti Bersama</span>
            </div>
          </div>

          <div class="tm-card-sub">
            <h3>Libur panjang terlama {{ LATEST_YEAR }}</h3>
            <ul>
              <li
                v-for="lw in topLongWeekends"
                :key="`${lw.startDate}-${lw.endDate}`"
              >
                <span class="tm-mini-days">{{ lw.totalDays }} hari</span>
                <span class="tm-mini-range">
                  {{ formatDateShortId(lw.startDate) }} –
                  {{ formatDateShortId(lw.endDate) }}
                </span>
                <span class="tm-mini-label">
                  {{ lw.holidays[0]?.localName }}
                </span>
              </li>
            </ul>
          </div>

          <a :href="withBase('/kalender')" class="tm-card-footer-link">
            Buka halaman kalender penuh ↗
          </a>
        </aside>
      </div>
    </section>

    <section id="kalender" class="tm-section">
      <div class="tm-container">
        <div class="tm-section-head">
          <h2>Kalender Libur Indonesia</h2>
          <p>
            Pilih tahun, saring libur nasional atau cuti bersama, dan klik
            tanggal mana saja untuk melihat nama resmi beserta rujukan SKB 3
            Menteri.
          </p>
        </div>

        <HolidayCalendar :initial-year="LATEST_YEAR" />
      </div>
    </section>

    <section id="simulasi" class="tm-section tm-section-tinted">
      <div class="tm-container">
        <div class="tm-section-head">
          <h2>Coba Hitung Hari Kerja</h2>
          <p>
            Simulasi langsung perhitungan jatuh tempo, cek status tanggal, atau
            jumlah hari kerja dalam rentang tertentu. Perintah
            <code>curl</code> di bawahnya bisa langsung dipakai di aplikasi.
          </p>
        </div>

        <WorkdayPlayground />
      </div>
    </section>

    <section id="developer" class="tm-section">
      <div class="tm-container">
        <div class="tm-section-head">
          <h2>Pakai di Aplikasi</h2>
          <p>
            Gunakan REST API read-only di Cloudflare Workers untuk data yang
            selalu terpusat, atau pasang package npm kalau perhitungan ingin
            jalan lokal tanpa panggilan jaringan.
          </p>
        </div>

        <div class="tm-dev-grid">
          <article class="tm-code-card">
            <div class="tm-code-card-head">
              <div>
                <h3>REST API publik</h3>
                <p>Tanpa API key, respons JSON konsisten, siap di-cache.</p>
              </div>
              <button
                type="button"
                class="tm-copy-btn"
                @click="copySnippet('curl', curlSnippet)"
              >
                {{ copiedKey === "curl" ? "Tersalin" : "Salin" }}
              </button>
            </div>
            <pre><code>{{ curlSnippet }}</code></pre>
            <div class="tm-code-card-links">
              <a :href="withBase('/guide/getting-started')">Panduan Mulai</a>
              <a :href="withBase('/guide/api-reference')">Referensi Endpoint</a>
            </div>
          </article>

          <article class="tm-code-card">
            <div class="tm-code-card-head">
              <div>
                <h3>Package npm</h3>
                <p><code>pnpm add @sangkan-dev/titimangsa</code></p>
              </div>
              <button
                type="button"
                class="tm-copy-btn"
                @click="copySnippet('npm', npmSnippet)"
              >
                {{ copiedKey === "npm" ? "Tersalin" : "Salin" }}
              </button>
            </div>
            <pre><code>{{ npmSnippet }}</code></pre>
            <div class="tm-code-card-links">
              <a :href="withBase('/guide/data-sources')">Sumber Data</a>
              <a :href="withBase('/guide/contributing-data')"
                >Kontribusi Dataset</a
              >
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="tm-section tm-section-disclaimer">
      <div class="tm-container">
        <div class="tm-disclaimer-box">
          <div class="tm-disclaimer-copy">
            <h2>Catatan Sumber &amp; Status Tidak Resmi</h2>
            <p>
              Titimangsa bukan API resmi pemerintah. Dataset dikurasi dari
              dokumen resmi pemerintah yang tersedia untuk publik. Untuk
              kepastian hukum atau administratif, selalu rujuk dokumen sumber
              asli.
            </p>
            <p class="tm-disclaimer-en">
              Titimangsa is not an official government API. The dataset is
              curated from publicly available official government documents.
              Always refer to the original documents for legal or administrative
              certainty.
            </p>
          </div>

          <div class="tm-disclaimer-sources">
            <h3>Dokumen SKB yang dirujuk</h3>
            <ul>
              <li v-for="ds in DATASETS" :key="ds.year">
                <span class="tm-src-year">{{ ds.year }}</span>
                <div class="tm-src-links">
                  <a
                    v-for="src in ds.sources"
                    :key="src.id"
                    :href="src.url"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ src.publisher }} — {{ src.type }} ↗
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
