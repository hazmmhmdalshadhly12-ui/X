import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// إعداد OpenNext لتشغيل Next.js على Cloudflare Workers
// (بدون R2 — صفحات الموقع ديناميكية أو ثابتة ولا تحتاج cache خارجي)
//
// buildCommand: بناء Next.js مباشرة بأمر npx بدلاً من "npm run build" الافتراضية.
// هذا ضروري لأن سكربت build في package.json يشغّل opennextjs-cloudflare build نفسه،
// ولو نفّذته الأداة داخلياً لحصلت حلقة استدعاء لا نهائية (build ← opennext ← build ...).
// بهذا الإعداد تعمل الأوامر الثلاثة بشكل صحيح: npm run build / build:worker / deploy:worker.
export default {
  ...defineCloudflareConfig({}),
  buildCommand: "npx next build",
};
