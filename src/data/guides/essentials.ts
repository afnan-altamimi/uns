/**
 * Visitor Essentials content. Every section that states a changeable fact
 * carries sources and the date we checked them. Update `checked` when re-verified.
 */
type Bi = { ar: string; en: string };
export interface EssentialSource { title: string; url: string; date?: string }
export interface EssentialSection {
  id: string;
  title: Bi;
  icon: string;
  /** Paragraphs; a line starting with "- " is rendered as a list item. */
  body: { ar: string[]; en: string[] };
  sources: EssentialSource[];
  checked: string;
  links?: { label: Bi; url: string }[];
}
const C = '2026-12-15';

export const ESSENTIALS: EssentialSection[] = [
  {
    id: 'emergency', icon: 'cross', checked: C,
    title: { ar: 'أرقام الطوارئ', en: 'Emergency numbers' },
    body: {
      ar: ['في أي حالة طارئة اتصل بالرقم الموحّد 911. افتُتح مركز العمليات الأمنية الموحدة 911 في المدينة المنورة في مايو 2025، ويربط 28 جهة إسعافية وخدمية في المنطقة.',
        'الأرقام المعروفة السابقة ما زالت منشورة على نطاق واسع:', '- الشرطة: 999', '- الإسعاف: 997', '- الدفاع المدني: 998', '- المرور: 993',
        '- مركز الاتصال السياحي: 930 من داخل المملكة'],
      en: ['In any emergency call the unified number 911. Madinah\'s unified 911 security operations centre opened in May 2025 and links 28 emergency and service agencies in the region.',
        'The older numbers are still widely published:', '- Police: 999', '- Ambulance: 997', '- Civil Defence: 998', '- Traffic: 993',
        '- Tourism call centre: 930 from within Saudi Arabia'],
    },
    sources: [
      { title: 'Saudi Gazette — Interior minister launches 911 operations center in Madinah', url: 'https://saudigazette.com.sa/article/651508/SAUDI-ARABIA/Interior-minister-launches-911-operations-center-in-Madinah', date: '2025-05-05' },
      { title: 'Gulf News — Saudi Arabia: telephone numbers every tourist must save', url: 'https://gulfnews.com/living-in-uae/ask-us/saudi-arabia-19-telephone-numbers-every-tourist-and-resident-must-save-1.1681300190393', date: '2023-04-17' },
    ],
  },
  {
    id: 'prophets-mosque', icon: 'dome', checked: C,
    title: { ar: 'زيارة المسجد النبوي', en: 'Visiting the Prophet\'s Mosque' },
    body: {
      ar: ['المسجد مفتوح للصلاة في كل الأوقات، والمداخل والمصليات للنساء منفصلة عن الرجال وتُحدَّد بلوحات عند الأبواب.',
        'يقع المسجد على بعد نحو 5 كم بخط مستقيم من سكن الأنس. وقت الذروة قبل الصلوات وبعدها، خاصة الجمعة والمغرب والعشاء، فاحسب وقتًا إضافيًا للوصول والمواقف.',
        'تنشر الهيئة العامة للعناية بشؤون المسجد الحرام والمسجد النبوي الخدمات والإرشادات الرسمية للزوار.'],
      en: ['The mosque is open for prayer at all times. Women\'s entrances and prayer halls are separate from men\'s and are signposted at the gates.',
        'It is about 5 km from UNS in a straight line. The busiest times are before and after prayers, especially Friday, Maghrib and Isha, so allow extra time to arrive and park.',
        'The General Authority for the Affairs of the Two Holy Mosques publishes official services and guidance for visitors.'],
    },
    links: [{ label: { ar: 'الموقع الرسمي للهيئة', en: 'Official authority website' }, url: 'https://wmn.gov.sa/' }],
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'rawdah', icon: 'arch', checked: C,
    title: { ar: 'الروضة الشريفة وتطبيق نسك', en: 'The Rawdah and the Nusuk app' },
    body: {
      ar: ['تتطلب زيارة الروضة الشريفة تصريحًا مجانيًا يُحجز عبر تطبيق نسك (خدمة «حجز زيارة الروضة»)، ويُعرض رمز QR عند الدخول. تجنّب أي جهة تطلب مالًا مقابل الحجز.',
        'أوقات الرجال والنساء مختلفة، وتُطرح المواعيد قبل أيام وتنفد بسرعة في رمضان والمواسم؛ تابع التطبيق يوميًا.',
        'في يناير 2025 أُعلن أن من يكون قريبًا من المسجد النبوي يمكنه حجز زيارة متكررة عبر «المسار الفوري» في نسك مع تفعيل الموقع. القواعد تتغير، فالمرجع دائمًا هو التطبيق نفسه.'],
      en: ['Visiting the Rawdah needs a free permit booked in the Nusuk app ("Book Rawdah visit"); a QR code is shown at entry. Avoid anyone who charges for booking.',
        'Men\'s and women\'s times differ. Slots are released a few days ahead and go quickly in Ramadan and peak seasons, so check the app daily.',
        'In January 2025 it was announced that people near the Prophet\'s Mosque can book repeat visits through Nusuk\'s instant track with location turned on. Rules change, so the app itself is always the reference.'],
    },
    links: [{ label: { ar: 'نسك', en: 'Nusuk' }, url: 'https://www.nusuk.sa/' }],
    sources: [
      { title: 'Siasat — Multiple visits to Rawdah allowed annually, conditions apply', url: 'https://www.siasat.com/saudi-arabia-multiple-visits-to-rawdah-in-madinah-allowed-annually-conditions-apply-3159737', date: '2025-01-05' },
      { title: 'HalalBooking — How to book Rawdah permits', url: 'https://halalbooking.com/en/umrah/madinah/rawdah' },
    ],
  },
  {
    id: 'prayer-times', icon: 'clock', checked: C,
    title: { ar: 'أوقات الصلاة', en: 'Prayer times' },
    body: {
      ar: ['تتغير أوقات الصلاة يوميًا. اعتمد على تقويم أم القرى أو تطبيقات المسجد النبوي الرسمية، ورتّب زياراتك ومواعيد المطاعم حولها؛ كثير من المحلات تغلق مؤقتًا وقت الصلاة.'],
      en: ['Prayer times change every day. Use the Umm al-Qura calendar or the Prophet\'s Mosque\'s official channels, and plan visits and meals around them; many shops close briefly during prayer.'],
    },
    links: [{ label: { ar: 'الهيئة العامة للعناية بشؤون الحرمين', en: 'Two Holy Mosques authority' }, url: 'https://wmn.gov.sa/' }],
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'airport', icon: 'globe', checked: C,
    title: { ar: 'المطار والوصول', en: 'Airport and arrival' },
    body: {
      ar: ['مطار الأمير محمد بن عبدالعزيز الدولي يبعد نحو 14 كم بخط مستقيم عن سكن الأنس.',
        'من المطار: سيارات الأجرة المرخصة وتطبيقات النقل، أو حافلات المدينة (المسار 400 يربط المطار بالمسجد النبوي على مدار الساعة)، أو قطار الحرمين من محطة المدينة.'],
      en: ['Prince Mohammad bin Abdulaziz International Airport is about 14 km from UNS in a straight line.',
        'From the airport: licensed taxis and ride-hailing apps, Madinah Buses (route 400 links the airport and the Prophet\'s Mosque around the clock), or the Haramain train from Madinah station.'],
    },
    sources: [{ title: 'Saudi Gazette — Madinah Buses announces schedule of new 15-route services', url: 'https://saudigazette.com.sa/article/660097/saudi-arabia/madinah-buses-announces-schedule-of-new-15-route-services', date: '2026-03-30' }],
  },
  {
    id: 'transport', icon: 'bus', checked: C,
    title: { ar: 'التنقل داخل المدينة', en: 'Getting around' },
    body: {
      ar: ['أسهل طريقة من سكن الأنس هي السيارة أو تطبيقات النقل المرخصة؛ معظم المعالم على بعد 3 إلى 10 كم.',
        '- حافلات المدينة: 15 مسارًا؛ خمسة تعمل 24 ساعة، وعشرة من 6 صباحًا حتى 11:59 مساءً (حسب إعلان مارس 2026). قد تتغير الخدمة في موسم الحج.',
        '- سيارات الأجرة: اتفق على الأجرة أو استخدم العداد/التطبيق قبل الركوب.',
        '- المشي: ممتع حول الحرم وعلى ممشى قباء، لكن الطرق حول السكن مخصصة للسيارات أكثر من المشاة.'],
      en: ['The easiest way from UNS is by car or a licensed ride-hailing app; most sights are 3 to 10 km away.',
        '- Madinah Buses: 15 routes; five run 24 hours and ten run 6:00 to 23:59 (per the March 2026 announcement). Service can change in Hajj season.',
        '- Taxis: agree the fare or use the meter/app before you ride.',
        '- Walking: pleasant around the Haram and on the Quba Walkway, but roads around UNS are built more for cars than pedestrians.'],
    },
    sources: [
      { title: 'Saudi Gazette — Madinah Buses announces schedule of new 15-route services', url: 'https://saudigazette.com.sa/article/660097/saudi-arabia/madinah-buses-announces-schedule-of-new-15-route-services', date: '2026-03-30' },
      { title: 'Gulf News — Madinah Buses suspends services temporarily for Hajj operations', url: 'https://gulfnews.com/world/gulf/saudi/saudi-arabia-madinah-buses-project-suspends-services-temporarily-for-hajj-operations-1.500552254' },
    ],
  },
  {
    id: 'haramain', icon: 'bus', checked: C,
    title: { ar: 'قطار الحرمين السريع', en: 'Haramain High Speed Railway' },
    body: {
      ar: ['يربط القطار المدينة بمكة المكرمة وجدة (السليمانية ومطار الملك عبدالعزيز) ومدينة الملك عبدالله الاقتصادية.',
        '- المدينة ↔ مكة: نحو ساعتين إلى ساعتين و45 دقيقة.', '- المدينة ↔ مطار جدة: نحو ساعتين.',
        'الحجز من الموقع الرسمي أو تطبيق HHR، ويلزم رقم الجواز أو الإقامة. يُسمح عادة بحقيبة واحدة حتى 25 كجم لكل بالغ؛ تأكد من الشروط الحالية عند الحجز.'],
      en: ['The railway links Madinah with Makkah, Jeddah (Al Sulaymaniyah and King Abdulaziz Airport) and King Abdullah Economic City.',
        '- Madinah ↔ Makkah: about 2 h to 2 h 45 min.', '- Madinah ↔ Jeddah airport: about 2 h.',
        'Book on the official website or the HHR app; a passport or iqama number is required. One checked bag up to 25 kg per adult is usually included; confirm current rules when booking.'],
    },
    links: [{ label: { ar: 'الحجز الرسمي', en: 'Official booking' }, url: 'https://sar.hhr.sa/' }],
    sources: [{ title: 'Wego — Haramain High Speed Railway guide (updated Oct 2026)', url: 'https://blog.wego.com/haramain-high-speed-railway/', date: '2026-10-12' }],
  },
  {
    id: 'medical', icon: 'stetho', checked: C,
    title: { ar: 'الرعاية الطبية والصيدليات', en: 'Medical care and pharmacies' },
    body: {
      ar: ['أقرب المستشفيات والعيادات والصيدليات إلى السكن معروضة على الخريطة وفي صفحة «حول سكن الأنس»، مع المسافة. الصيدليات منتشرة وكثير منها يعمل لساعات متأخرة.',
        'في الحالات الطارئة اتصل بـ 911 أو اذهب إلى أقرب قسم طوارئ.'],
      en: ['The nearest hospitals, clinics and pharmacies to UNS are on the map and on the Around UNS page, with distances. Pharmacies are everywhere and many open late.',
        'In an emergency call 911 or go to the nearest emergency department.'],
    },
    sources: [{ title: 'Overture Maps Foundation — Places (release 2026-11-18)', url: 'https://docs.overturemaps.org/guides/places/' }],
  },
  {
    id: 'etiquette', icon: 'info', checked: C,
    title: { ar: 'آداب الزيارة', en: 'Etiquette' },
    body: {
      ar: ['- اللباس المحتشم في كل مكان، والتزام الحجاب للنساء داخل المساجد.', '- اخفض صوتك في المساجد وتجنب التدافع.',
        '- التصوير داخل المسجد النبوي مقيّد؛ اتبع تعليمات المنظمين ولا تصوّر المصلين.', '- احترم أوقات الصلاة؛ قد تغلق المحلات مؤقتًا.',
        '- اتبع تعليمات رجال الأمن والمنظمين في الساحات والمداخل.'],
      en: ['- Dress modestly everywhere; women cover their hair inside mosques.', '- Keep your voice low in mosques and avoid pushing in crowds.',
        '- Photography inside the Prophet\'s Mosque is restricted; follow the staff and do not photograph worshippers.', '- Respect prayer times; shops may close briefly.',
        '- Follow instructions from security and staff in the courtyards and gates.'],
    },
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'weather', icon: 'globe', checked: C,
    title: { ar: 'الطقس', en: 'Weather' },
    body: {
      ar: ['مناخ المدينة صحراوي حار: الصيف (يونيو–سبتمبر) حار جدًا وتتجاوز العظمى غالبًا 40°م، والشتاء (ديسمبر–فبراير) معتدل نهارًا وبارد ليلًا.',
        'احمل الماء وواقي الشمس، واجعل الأنشطة الخارجية في الصباح الباكر أو المساء صيفًا. قد تسبب الأمطار النادرة سيولًا في الأودية.'],
      en: ['Madinah has a hot desert climate: summer (June–September) is very hot with highs often above 40°C, and winter (December–February) is mild by day and cool at night.',
        'Carry water and sunscreen, and keep outdoor plans to early morning or evening in summer. Rare rains can cause flash floods in wadis.'],
    },
    sources: [{ title: 'Wikipedia — Medina (climate)', url: 'https://en.wikipedia.org/wiki/Medina#Climate' }],
  },
  {
    id: 'seasons', icon: 'lantern', checked: C,
    title: { ar: 'رمضان والحج', en: 'Ramadan and Hajj' },
    body: {
      ar: ['تتبع المواسم التقويم الهجري (أم القرى) وتتقدم نحو 11 يومًا كل سنة ميلادية. يُتوقع أن يبدأ رمضان 1448هـ في أوائل فبراير 2027 تقريبًا، وأن يكون موسم الحج في مايو 2027 تقريبًا؛ تأكد من الإعلان الرسمي.',
        'في رمضان تتغير مواعيد المطاعم والمحلات، ويزدحم الحرم بشدة خاصة في العشر الأواخر. قبل الحج وبعده تمتلئ المدينة بالحجاج وتتغير بعض خدمات النقل.'],
      en: ['Seasons follow the Hijri (Umm al-Qura) calendar and move about 11 days earlier each Gregorian year. Ramadan 1448 is expected to begin around early February 2027 and Hajj to fall around May 2027; confirm with the official announcement.',
        'In Ramadan restaurant and shop hours change and the Haram is extremely busy, especially in the last ten nights. Before and after Hajj the city fills with pilgrims and some transport services change.'],
    },
    sources: [{ title: 'Gulf News — Madinah Buses suspends services temporarily for Hajj operations', url: 'https://gulfnews.com/world/gulf/saudi/saudi-arabia-madinah-buses-project-suspends-services-temporarily-for-hajj-operations-1.500552254' }],
  },
  {
    id: 'accessibility', icon: 'family', checked: C,
    title: { ar: 'الإمكانية والوصول والعائلات', en: 'Accessibility and families' },
    body: {
      ar: ['يوفر المسجد النبوي عربات للتنقل ومداخل مهيأة لذوي الإعاقة وكبار السن؛ اسأل المنظمين عند البوابات عن أقرب مدخل مناسب.',
        'للعائلات: الحدائق والمتاحف الحديثة وبوليفارد المحمدية خيارات مريحة. في صفحة كل مكان نذكر ملاءمته للعائلات عندما تتوفر معلومة موثوقة، ونترك الحقل فارغًا عندما لا نعرف.'],
      en: ['The Prophet\'s Mosque provides wheelchairs and accessible entrances for disabled and elderly visitors; ask staff at the gates for the most suitable entrance.',
        'For families: parks, modern museums and Mohammadiyah Boulevard are easy choices. Each place page notes family suitability when we have reliable information, and leaves it empty when we do not.'],
    },
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
];

export const PHRASES: { ar: string; tr: string; en: string }[] = [
  { ar: 'السلام عليكم', tr: 'as-salāmu ʿalaykum', en: 'Peace be upon you (hello)' },
  { ar: 'وعليكم السلام', tr: 'wa ʿalaykumu s-salām', en: 'And upon you peace (reply)' },
  { ar: 'شكرًا / جزاك الله خيرًا', tr: 'shukran / jazāk allāhu khayran', en: 'Thank you' },
  { ar: 'لو سمحت', tr: 'law samaḥt', en: 'Excuse me / please' },
  { ar: 'كم السعر؟', tr: 'kam as-siʿr?', en: 'How much is it?' },
  { ar: 'وين المسجد النبوي؟', tr: 'wēn al-masjid an-nabawī?', en: 'Where is the Prophet\'s Mosque?' },
  { ar: 'أبغى أروح…', tr: 'abghā arūḥ…', en: 'I want to go to…' },
  { ar: 'مستشفى / صيدلية', tr: 'mustashfā / ṣaydaliyya', en: 'Hospital / pharmacy' },
  { ar: 'إن شاء الله', tr: 'in shāʾ allāh', en: 'God willing' },
  { ar: 'الحمد لله', tr: 'al-ḥamdu lillāh', en: 'Praise be to God (I\'m fine)' },
];

export const FAQ: { q: Bi; a: Bi }[] = [
  { q: { ar: 'هل يستقبل سكن الأنس حجوزات الآن؟', en: 'Is UNS Residence taking bookings?' },
    a: { ar: 'ليس بعد. السكن قيد التجهيز، وهذا الموقع دليل للمدينة فقط في مرحلته الأولى.', en: 'Not yet. The residence is being prepared, and this site is a city guide only in its first phase.' } },
  { q: { ar: 'كم يبعد السكن عن المسجد النبوي؟', en: 'How far is UNS from the Prophet\'s Mosque?' },
    a: { ar: 'نحو 5٫3 كم بخط مستقيم. وقت السيارة الفعلي يتبع الزحام، خاصة قرب أوقات الصلاة.', en: 'About 5.3 km in a straight line. Actual driving time depends on traffic, especially near prayer times.' } },
  { q: { ar: 'هل المسافات في الموقع مسافات طرق؟', en: 'Are the distances on this site road distances?' },
    a: { ar: 'لا. المسافة الافتراضية بخط مستقيم ومكتوب ذلك بجانبها. تقديرات المشي محسوبة على شبكة الطرق ومُعلَّمة بوضوح. للمسافة الفعلية افتح الاتجاهات في خرائط Google.', en: 'No. The default distance is straight-line and labelled as such. Walking estimates are computed on the road network and clearly marked. For the actual route, open directions in Google Maps.' } },
  { q: { ar: 'كيف أحجز زيارة الروضة؟', en: 'How do I book a Rawdah visit?' },
    a: { ar: 'عبر تطبيق نسك مجانًا. التفاصيل في قسم «الروضة الشريفة» أعلاه.', en: 'Free, through the Nusuk app. See the Rawdah section above.' } },
  { q: { ar: 'هل تحفظون بياناتي؟', en: 'Do you store my data?' },
    a: { ar: 'لا. الأماكن المحفوظة وخطتك تبقى في متصفحك فقط، ولا نطلب موقعك إلا عند ضغطك على زر تحديد الموقع.', en: 'No. Saved places and your plan stay in your browser only, and we ask for your location only when you tap the locate button.' } },
  { q: { ar: 'هل جرّبتم هذه المطاعم بأنفسكم؟', en: 'Have you tried these restaurants yourselves?' },
    a: { ar: 'لا ندّعي ذلك. الاختيارات مبنية على البحث والمصادر المذكورة في صفحة كل مكان، مع تاريخ آخر تحقق.', en: 'We do not claim to. Picks are based on research and the sources listed on each place page, with the date last checked.' } },
];
