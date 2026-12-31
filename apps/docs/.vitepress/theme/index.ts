import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import HolidayCalendar from "./components/HolidayCalendar.vue";
import TitimangsaHome from "./components/TitimangsaHome.vue";
import WorkdayPlayground from "./components/WorkdayPlayground.vue";
import "./style.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("HolidayCalendar", HolidayCalendar);
    app.component("TitimangsaHome", TitimangsaHome);
    app.component("WorkdayPlayground", WorkdayPlayground);
  },
} satisfies Theme;
