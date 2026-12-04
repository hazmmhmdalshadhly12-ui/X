-- ============================================================
-- seed.sql — بيانات البداية
-- معرض الشاذلي للأثاث الراقي
--
-- ملاحظات مهمة:
-- * العروض الثلاثة حقيقية (من منشورات صفحة النشاط).
-- * الأرقام والعناوين في site_settings فارغة عمداً — عبّئها من
--   لوحة التحكم > الإعدادات بعد أول تسجيل دخول.
-- * آراء العملاء الابتدائية أمثلة استرشادية — استبدلها بآراء
--   عملائك الحقيقيين أو احذفها من لوحة التحكم.
-- * الملف قابل لإعادة التنفيذ دون تكرار البيانات (ON CONFLICT).
-- ============================================================

-- ---------- التصنيفات ----------
insert into public.categories (id, slug, name_ar, name_en, description_ar, description_en, image_url, sort_order, is_active) values
  ('00000000-0000-4000-a000-000000000001', 'bedrooms',       'غرف النوم',           'Bedrooms',                 'غرف نوم كلاسيكية كاملة بتفاصيل نقش فاخر',        'Complete classic bedroom sets with luxurious carving details',   '/images/cat-bedrooms.png', 1, true),
  ('00000000-0000-4000-a000-000000000002', 'kids-rooms',     'غرف الأطفال',         'Kids Rooms',               'غرف أطفال مرحة وآمنة بتصميمات أنيقة',             'Playful, safe kids rooms with elegant designs',                  '/images/cat-kids.png',     2, true),
  ('00000000-0000-4000-a000-000000000003', 'dining-corners', 'ركنات وأدوات سفرة',   'Dining Corners',           'ركنات سفرة بمقاسات مختلفة وتنجيد مريح',           'Dining corners in various sizes with comfortable upholstery',    '/images/cat-dining.png',   3, true),
  ('00000000-0000-4000-a000-000000000004', 'vitrines',       'نيش وجزامة',          'Vitrines & Shoe Cabinets', 'نيش عرض أنيق وجزامة مدخل عملية',                  'Elegant display vitrines and practical entrance cabinets',       '/images/cat-vitrine.png',  4, true),
  ('00000000-0000-4000-a000-000000000005', 'salons',         'صالونات وكنب',        'Salons & Sofas',           'صالونات استقبال شرقية بروح كلاسيكية',             'Oriental reception salons with a classic soul',                  '/images/cat-salon.png',    5, true),
  ('00000000-0000-4000-a000-000000000006', 'dressers',       'تسريحات وملا',        'Dressers & Mirrors',       'تسريحات وملا بإطارات مذهبة وأنيقة',               'Dressers and mirrors with elegant gilded frames',                '/images/cat-dresser.png',  6, true)
on conflict (slug) do nothing;

-- ---------- المنتجات: العروض الحقيقية الثلاثة ----------
insert into public.products (id, slug, category_id, name_ar, name_en, description_ar, description_en, price, is_offer, offer_tag_ar, offer_tag_en, features, images, featured, is_active, sort_order) values
  ('00000000-0000-4000-b000-000000000001', 'offer-taghiz-86',
   '00000000-0000-4000-a000-000000000001',
   'عرض تجهيز شقة كاملة — الباقة الأولى', 'Full Home Package — First Bundle',
   'عرض متكامل لتجهيز البيت: غرفة نوم + غرفة أطفال بمساحة متر ونص + ركنة سفرة 6 متر + نيش + جزامة + الملا هدية.',
   'A complete home bundle: bedroom + kids room (1.5m) + 6m dining corner + vitrine + shoe cabinet + free mirror.',
   86000, true, 'الأكثر طلباً', 'Most requested',
   '[{"ar":"غرفة نوم كاملة","en":"Complete bedroom"},{"ar":"غرفة أطفال — متر ونص","en":"Kids room — 1.5 meters"},{"ar":"ركنة سفرة 6 متر","en":"6-meter dining corner"},{"ar":"نيش","en":"Vitrine"},{"ar":"جزامة","en":"Shoe cabinet"},{"ar":"الملا هدية","en":"Mirror — free gift"}]'::jsonb,
   '[{"url":"/images/offer-1.png","alt":"عرض تجهيز شقة كاملة - الباقة الأولى"}]'::jsonb,
   true, true, 1),
  ('00000000-0000-4000-b000-000000000002', 'offer-taghiz-95',
   '00000000-0000-4000-a000-000000000001',
   'عرض تجهيز شقة كاملة — الباقة الثانية', 'Full Home Package — Second Bundle',
   'باقة أوسع لبيت محتاج مساحة أكبر: غرفة نوم + غرفة أطفال 2 متر + ركنة سفرة 6 متر + نيش + الملا هدية.',
   'A wider bundle: bedroom + 2m kids room + 6m dining corner + vitrine + free mirror.',
   95000, true, 'قيمة ممتازة', 'Great value',
   '[{"ar":"غرفة نوم كاملة","en":"Complete bedroom"},{"ar":"غرفة أطفال — 2 متر","en":"Kids room — 2 meters"},{"ar":"ركنة سفرة 6 متر","en":"6-meter dining corner"},{"ar":"نيش","en":"Vitrine"},{"ar":"الملا هدية","en":"Mirror — free gift"}]'::jsonb,
   '[{"url":"/images/offer-2.png","alt":"عرض تجهيز شقة كاملة - الباقة الثانية"}]'::jsonb,
   true, true, 2),
  ('00000000-0000-4000-b000-000000000003', 'offer-taghiz-105',
   '00000000-0000-4000-a000-000000000001',
   'عرض تجهيز شقة كاملة — الباقة الثالثة', 'Full Home Package — Third Bundle',
   'الباقة الأشمل: غرفة نوم كبيرة + غرفة أطفال 2 متر + ركنة سفرة 6 متر + نيش + جزامة + الملا + التركيب هدية.',
   'The most complete bundle: large bedroom + 2m kids room + 6m dining corner + vitrine + shoe cabinet + mirror + free installation.',
   105000, true, 'تركيب مجاني', 'Free installation',
   '[{"ar":"غرفة نوم كبيرة","en":"Large bedroom"},{"ar":"غرفة أطفال — 2 متر","en":"Kids room — 2 meters"},{"ar":"ركنة سفرة 6 متر","en":"6-meter dining corner"},{"ar":"نيش","en":"Vitrine"},{"ar":"جزامة","en":"Shoe cabinet"},{"ar":"الملا","en":"Mirror"},{"ar":"التركيب هدية","en":"Installation — free gift"}]'::jsonb,
   '[{"url":"/images/offer-3.png","alt":"عرض تجهيز شقة كاملة - الباقة الثالثة"}]'::jsonb,
   true, true, 3)
on conflict (slug) do nothing;

-- ---------- منتجات إضافية ----------
insert into public.products (id, slug, category_id, name_ar, name_en, description_ar, description_en, price, is_offer, features, images, featured, is_active, sort_order) values
  ('00000000-0000-4000-b000-000000000011', 'classic-royal-bedroom',
   '00000000-0000-4000-a000-000000000001',
   'غرفة نوم كلاسيك رويال', 'Classic Royal Bedroom',
   'غرفة نوم كاملة بنقشات يدوية وتنجيد فاخر — السرير + الدولاب + كومودينو + تسريحة.',
   'Complete bedroom with hand carvings and luxury upholstery — bed, wardrobe, nightstands and dresser.',
   null, false,
   '[{"ar":"سرير كينج بهيدبورد منجد","en":"King bed with upholstered headboard"},{"ar":"دولاب بأبواب سحاب","en":"Sliding-door wardrobe"},{"ar":"كومودينو × 2","en":"2 nightstands"},{"ar":"تسريحة + كرسي","en":"Dresser + stool"}]'::jsonb,
   '[{"url":"/images/cat-bedrooms.png","alt":"غرفة نوم كلاسيك رويال"}]'::jsonb,
   true, true, 10),
  ('00000000-0000-4000-b000-000000000012', 'elegant-kids-room',
   '00000000-0000-4000-a000-000000000002',
   'غرفة أطفال إليجانت', 'Elegant Kids Room',
   'غرفة أطفال بسريرين وتسريحة ومكتب دراسة — ألوان هادئة وخامات آمنة.',
   'Kids room with two beds, dresser and study desk — calm colors and safe materials.',
   null, false,
   '[{"ar":"سريران بحواجز أمان","en":"Two beds with safety rails"},{"ar":"دولاب ملابس","en":"Wardrobe"},{"ar":"مكتب دراسة","en":"Study desk"}]'::jsonb,
   '[{"url":"/images/cat-kids.png","alt":"غرفة أطفال إليجانت"}]'::jsonb,
   false, true, 11),
  ('00000000-0000-4000-b000-000000000013', 'dining-corner-6m',
   '00000000-0000-4000-a000-000000000003',
   'ركنة سفرة 6 متر', '6-Meter Dining Corner',
   'ركنة سفرة خشب زان بتنجيد بيج مقاوم — مقاس 6 متر مع طبلية رخام.',
   'Beech-wood dining corner with durable beige upholstery — 6 meters with marble table.',
   null, false,
   '[{"ar":"خشب زان مجفف","en":"Dried beech wood"},{"ar":"تنجيد قابل للفك والغسيل","en":"Removable, washable upholstery"},{"ar":"طبلية رخام أو زجاج","en":"Marble or glass table"}]'::jsonb,
   '[{"url":"/images/cat-dining.png","alt":"ركنة سفرة 6 متر"}]'::jsonb,
   true, true, 12),
  ('00000000-0000-4000-b000-000000000014', 'glass-vitrine',
   '00000000-0000-4000-a000-000000000004',
   'نيش عرض زجاج بإضاءة', 'Illuminated Glass Vitrine',
   'نيش عرض بإطار خشب منقوش وإضاءة داخلية وأرفف زجاج مقوى.',
   'Display vitrine with carved wood frame, interior lighting and tempered glass shelves.',
   null, false,
   '[{"ar":"إضاءة LED داخلية","en":"Interior LED lighting"},{"ar":"أرفف زجاج مقوى","en":"Tempered glass shelves"},{"ar":"نقش يدوي على الأبواب","en":"Hand carving on doors"}]'::jsonb,
   '[{"url":"/images/cat-vitrine.png","alt":"نيش عرض زجاج"}]'::jsonb,
   false, true, 13),
  ('00000000-0000-4000-b000-000000000015', 'oriental-salon',
   '00000000-0000-4000-a000-000000000005',
   'صالون استقبال شرقي', 'Oriental Reception Salon',
   'صالون استقبال 6 قطع بقماش دمشقي وخشب منقوش — فخامة تجمع العيلة.',
   '6-piece reception salon with damask fabric and carved wood — luxury for the whole family.',
   null, false,
   '[{"ar":"6 قطع كاملة","en":"Full 6 pieces"},{"ar":"قماش دمشقي مقاوم للبقع","en":"Stain-resistant damask"},{"ar":"خشب منقوش يدوياً","en":"Hand-carved wood"}]'::jsonb,
   '[{"url":"/images/cat-salon.png","alt":"صالون استقبال شرقي"}]'::jsonb,
   false, true, 14),
  ('00000000-0000-4000-b000-000000000016', 'gilded-dresser-set',
   '00000000-0000-4000-a000-000000000006',
   'تسريحة بملا مذهّبة', 'Dresser with Gilded Mirror',
   'تسريحة خشب بنقش كلاسيك مع ملا بإطار مذهّب وكرسي منجد.',
   'Classic carved dresser with gilded mirror frame and upholstered stool.',
   null, false,
   '[{"ar":"أدراج جانبية","en":"Side drawers"},{"ar":"ملا بإطار مذهّب","en":"Gilded-frame mirror"},{"ar":"كرسي منجد","en":"Upholstered stool"}]'::jsonb,
   '[{"url":"/images/cat-dresser.png","alt":"تسريحة بملا مذهبة"}]'::jsonb,
   false, true, 15)
on conflict (slug) do nothing;

-- ---------- معرض الأعمال ----------
insert into public.gallery_items (id, title_ar, title_en, image_url, section, sort_order, is_active) values
  ('00000000-0000-4000-c000-000000000001', 'صالة العرض الرئيسية',          'Main showroom hall',           '/images/gallery-showroom.png', 'showroom',  1, true),
  ('00000000-0000-4000-c000-000000000002', 'نقش يدوي على الخشب',           'Hand wood carving',            '/images/gallery-carving.png',  'details',   2, true),
  ('00000000-0000-4000-c000-000000000003', 'سفرة كلاسيك كاملة',            'Full classic dining set',      '/images/gallery-dining.png',   'projects',  3, true),
  ('00000000-0000-4000-c000-000000000004', 'غرفة نوم بألوان كحلي وذهبي',   'Navy & gold bedroom',          '/images/gallery-bedroom2.png', 'projects',  4, true),
  ('00000000-0000-4000-c000-000000000005', 'صالون استقبال فاخر',           'Luxury reception salon',       '/images/gallery-salon.png',    'projects',  5, true),
  ('00000000-0000-4000-c000-000000000006', 'من داخل الورشة',               'Inside the workshop',          '/images/gallery-workshop.png', 'details',   6, true),
  ('00000000-0000-4000-c000-000000000007', 'غرفة أطفال أنيقة',             'Elegant kids room',            '/images/cat-kids.png',         'projects',  7, true),
  ('00000000-0000-4000-c000-000000000008', 'نيش عرض بالإضاءة',             'Illuminated vitrine',          '/images/cat-vitrine.png',      'details',   8, true)
on conflict do nothing;

-- ---------- آراء العملاء (أمثلة — استبدلها بآراء حقيقية من لوحة التحكم) ----------
insert into public.testimonials (id, customer_name, city, rating, text_ar, text_en, is_published, sort_order) values
  ('00000000-0000-4000-d000-000000000001', 'أحمد م.',  'القاهرة',        5, 'جهزت شقتي بالكامل بعرض من المعرض — التزام في المواعيد وجودة الخشب ممتازة، والتركيب تم في يوم واحد.', 'Furnished my whole apartment with one of their packages — punctual, excellent wood quality, and installation was done in a single day.', true, 1),
  ('00000000-0000-4000-d000-000000000002', 'أم يوسف',  'الجيزة',         5, 'غرفة الأطفال طلعت أحلى من الصور، والألوان طلبتها مخصصة ونفذوها بالظبط.', 'The kids room turned out better than the photos; I requested custom colors and they delivered exactly.', true, 2),
  ('00000000-0000-4000-d000-000000000003', 'محمود س.', 'القاهرة الجديدة', 4, 'أسعار مناسبة جداً مقارنة بالسوق، والتعامل راقي من أول رسالة واتساب لحد التسليم.', 'Very fair prices compared to the market, and classy treatment from the first WhatsApp message to delivery.', true, 3),
  ('00000000-0000-4000-d000-000000000004', 'هدى ع.',   'الإسكندرية',     5, 'الركنة والنيش شكلهم فخم جداً وكل اللي زاروني سأل عليهم. توصيل سليم للإسكندرية.', 'The dining corner and vitrine look luxurious; everyone who visits asks about them. Safe delivery all the way to Alexandria.', true, 4),
  ('00000000-0000-4000-d000-000000000005', 'كريم ف.',  'حلوان',          5, 'بعد سنة استخدام كل حاجة زي ما هي — خامة تتحمل وشكل ثابت.', 'After a year of use everything is just like day one — durable materials that keep their look.', true, 5),
  ('00000000-0000-4000-d000-000000000006', 'شيماء ر.', '6 أكتوبر',       4, 'طلبت تعديل في مقاس الجزامة ونفذوه بدون أي مشاكل. خدمة عملاء محترمة.', 'I requested a custom size for the shoe cabinet and they made it with no issues. Respectful customer service.', true, 6)
on conflict do nothing;

-- ---------- الأسئلة الشائعة ----------
insert into public.faqs (id, question_ar, question_en, answer_ar, answer_en, sort_order, is_active) values
  ('00000000-0000-4000-e000-000000000001',
   'هل يمكن تنفيذ الأثاث بمقاسات مخصصة؟', 'Can furniture be made in custom sizes?',
   'نعم، جميع موديلاتنا تُصنع في ورشتنا الخاصّة، ويمكن تعديل المقاسات والألوان والأقمشة حسب مساحة بيتك وذوقك. تواصل معنا وسنرشدك للخيار الأنسب.',
   'Yes, all our models are made in our own workshop; sizes, colors and fabrics can be customized to your space and taste. Contact us and we''ll guide you to the best option.',
   1, true),
  ('00000000-0000-4000-e000-000000000002',
   'هل يوجد توصيل وتركيب خارج القاهرة؟', 'Do you deliver and install outside Cairo?',
   'نوصل ونركب في القاهرة الكبرى وجميع محافظات مصر. تُحدد رسوم التوصيل حسب المنطقة ويتم الاتفاق عليها قبل التعاقد.',
   'We deliver and install in Greater Cairo and all Egyptian governorates. Delivery fees depend on the region and are agreed before contracting.',
   2, true),
  ('00000000-0000-4000-e000-000000000003',
   'ما هي طرق الدفع؟', 'What are the payment methods?',
   'طرق الدفع مرنة: يتم دفع مقدم عند تأكيد التعاقد والباقي عند التسليم والتركيب. تواصل معنا لمعرفة التفاصيل والعروض الحالية.',
   'Flexible payment: a down payment upon confirming the contract and the rest upon delivery and installation. Contact us for current details and offers.',
   3, true),
  ('00000000-0000-4000-e000-000000000004',
   'كم تستغرق مدة تنفيذ الطلب؟', 'How long does an order take?',
   'تختلف المدة حسب حجم الطلب والتشطيبات المطلوبة؛ المنتجات الجاهزة من المعرض تُسلّم في مواعيد قصيرة، والموديلات المخصصة تُحدد مدتها عند الاتفاق.',
   'The duration varies by order size and finishes; ready showroom items deliver quickly, while custom models get a timeline agreed upfront.',
   4, true),
  ('00000000-0000-4000-e000-000000000005',
   'هل يوجد ضمان على الأثاث؟', 'Is there a warranty?',
   'نعم، منتجاتنا تشمل ضماناً ضد عيوب التصنيع، ويتم توثيق مدة الضمان وشروطه كتابياً عند التعاقد.',
   'Yes, our products carry a warranty against manufacturing defects; the duration and terms are documented in writing at contract time.',
   5, true),
  ('00000000-0000-4000-e000-000000000006',
   'هل يمكنني تغيير ألوان النقش أو القماش؟', 'Can I change carving colors or fabrics?',
   'بالتأكيد. نوفر تشكيلة ألوان نقش (ذهبي، شامواه، أبيض...) وأقمشة منوعة، ويمكنك مشاهدتها في المعرض قبل اتخاذ القرار.',
   'Absolutely. We offer a range of carving colors (gold, champagne, white...) and various fabrics; you can see them at the showroom before deciding.',
   6, true),
  ('00000000-0000-4000-e000-000000000007',
   'كيف أطلب عرض سعر مخصص؟', 'How do I get a custom quote?',
   'من صفحة (اطلب عرض سعر) في الموقع، أو راسلنا مباشرة على واتساب مع مساحة البيت والغرف المطلوبة، وسنرسل لك عرضاً مفصلاً في أسرع وقت.',
   'Use the Get a Quote page, or message us directly on WhatsApp with your space and required rooms, and we''ll send a detailed offer ASAP.',
   7, true),
  ('00000000-0000-4000-e000-000000000008',
   'هل يمكن زيارة المعرض ومشاهدة الأثاث؟', 'Can I visit the showroom?',
   'أهلاً بك في أي وقت خلال مواعيد العمل المعلنة في صفحة التواصل. ننصح بزيارتك لرؤية خامات التصنيع بنفسك قبل القرار.',
   'You''re welcome anytime during the working hours listed on our contact page. We recommend visiting to see the materials in person before deciding.',
   8, true)
on conflict do nothing;

-- ---------- إعدادات الموقع ----------
-- أرقام التواصل فارغة عمداً: عبّئها من لوحة التحكم > الإعدادات > بيانات النشاط
insert into public.site_settings (key, value) values
  (
    'business',
    '{
      "name_ar": "معرض الشاذلي للأثاث الراقي",
      "name_en": "Al-Shadhly Luxury Furniture",
      "tagline_ar": "أثاث كلاسيكي راقٍ وتجهيز شقق كاملة",
      "tagline_en": "Classic luxury furniture & full home packages",
      "phone": "",
      "whatsapp": "",
      "email": "",
      "address_ar": "القاهرة الكبرى — مصر",
      "address_en": "Greater Cairo — Egypt",
      "working_hours_ar": "يومياً من 10 صباحاً حتى 10 مساءً",
      "working_hours_en": "Daily from 10 AM to 10 PM",
      "map_url": "",
      "facebook_url": "https://www.facebook.com/share/14uxrLEANYt/",
      "instagram_url": "",
      "tiktok_url": ""
    }'::jsonb
  ),
  (
    'hero',
    '{
      "title_ar": "نفسك تفرّش بيتك وتجهّزه بأحلى الأثاث وبأقوى العروض؟",
      "title_en": "Want to furnish your home with the finest furniture at the strongest offers?",
      "subtitle_ar": "معرض الشاذلي جايبلك عروضاً مميزة وأسعاراً تناسب كل بيت — غرف نوم، غرف أطفال، ركنات، نيش، جزامة وملا.",
      "subtitle_en": "Al-Shadhly brings you special offers to suit every home — bedrooms, kids rooms, dining corners, vitrines, shoe cabinets and mirrors.",
      "image": "/images/hero-main.png"
    }'::jsonb
  ),
  (
    'about',
    '{
      "title_ar": "من الورشة إلى بيتك",
      "title_en": "From our workshop to your home",
      "body_ar": "معرض الشاذلي للأثاث الراقي متخصص في الأثاث الكلاسيكي وتجهيز الشقق الكاملة. نختار الخشب بعناية ونشرف على كل مراحل التصنيع والتشطيب، ونقدم عروضاً متكاملة تجعل تجهيز بيتك أسهل ما يمكن.",
      "body_en": "Al-Shadhly Luxury Furniture specializes in classic furniture and complete home packages. We select our timber carefully, supervise every stage of manufacturing and finishing, and offer complete packages that make furnishing your home easier than ever.",
      "workshop_image": "/images/about-workshop.png"
    }'::jsonb
  )
on conflict (key) do nothing;
