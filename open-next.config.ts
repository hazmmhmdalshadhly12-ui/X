import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// إعداد OpenNext لتشغيل Next.js على Cloudflare Workers
// (بدون R2 — صفحات الموقع ديناميكية أو ثابتة ولا تحتاج cache خارجي)
export default defineCloudflareConfig({});
