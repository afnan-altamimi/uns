/**
 * Visitor Essentials content. Sources and the check date stay in this file
 * for the team; they are not shown to visitors (owner, 2026-12-20).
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
      ar: ["في أي طارئ اتصل بالرقم الموحّد 911.", "- الشرطة: 999", "- الإسعاف: 997", "- الدفاع المدني: 998", "- المرور: 993", "- مركز الاتصال السياحي: 930"],
      en: ["In any emergency, call 911.", "- Police: 999", "- Ambulance: 997", "- Civil Defence: 998", "- Traffic: 993", "- Tourist helpline: 930"]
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
      ar: ["المسجد مفتوح للصلاة في كل وقت، وللنساء أبواب ومصليات خاصة تدلّك عليها اللوحات عند المداخل.", "يبعد عن سكن الأنس نحو خمسة كيلومترات. أشد الأوقات زحامًا قبيل الصلوات وبعدها، ولا سيما الجمعة والمغرب والعشاء؛ فاخرج مبكرًا ليتسع وقتك للموقف والوصول."],
      en: ["The mosque is open for prayer at every hour. Women have their own gates and prayer halls, signposted at each entrance.", "It lies about five kilometres from UNS. The crowds peak just before and after prayers, especially on Fridays and at Maghrib and Isha, so leave early and give yourself time to park."]
    },
    links: [{ label: { ar: 'الموقع الرسمي للهيئة', en: 'Official authority website' }, url: 'https://wmn.gov.sa/' }],
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'rawdah', icon: 'arch', checked: C,
    title: { ar: 'الروضة الشريفة وتطبيق نسك', en: 'The Rawdah and the Nusuk app' },
    body: {
      ar: ["زيارة الروضة الشريفة بتصريح مجاني يُحجز من تطبيق «نسك»، ويُبرز رمزه عند الدخول. لا تدفع لأي جهة مقابل الحجز.", "للرجال مواعيد وللنساء مواعيد أخرى، وتُطرح قبل أيام وتنفد سريعًا في رمضان والمواسم، فتابع التطبيق كل يوم."],
      en: ["A visit to the Rawdah needs a free permit from the Nusuk app; show its QR code at the entrance. Never pay anyone to book it.", "Men and women have separate times. Slots open a few days ahead and go fast in Ramadan and busy seasons, so check the app daily."]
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
      ar: ["تتغير أوقات الصلاة كل يوم، فاعتمد على تقويم أم القرى أو قنوات المسجد النبوي الرسمية. ورتّب مشاويرك ومواعيد طعامك حولها، فكثير من المحلات يغلق وقت الصلاة."],
      en: ["Prayer times shift daily; follow the Umm al-Qura calendar or the Prophet’s Mosque’s official channels. Plan outings and meals around them, as many shops close for prayer."]
    },
    links: [{ label: { ar: 'الهيئة العامة للعناية بشؤون الحرمين', en: 'Two Holy Mosques authority' }, url: 'https://wmn.gov.sa/' }],
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'airport', icon: 'globe', checked: C,
    title: { ar: 'المطار والوصول', en: 'Airport and arrival' },
    body: {
      ar: ["مطار الأمير محمد بن عبدالعزيز الدولي على بعد نحو أربعة عشر كيلومترًا من سكن الأنس.", "تصل منه بسيارات الأجرة المرخّصة وتطبيقات النقل، أو بحافلات المدينة (المسار 400 بين المطار والمسجد النبوي على مدار الساعة)، أو بقطار الحرمين من محطة المدينة."],
      en: ["Prince Mohammad bin Abdulaziz International Airport is about fourteen kilometres from UNS.", "From there, take a licensed taxi or a ride-hailing app, Madinah Buses (route 400 runs between the airport and the Prophet’s Mosque around the clock), or the Haramain train from Madinah station."]
    },
    sources: [{ title: 'Saudi Gazette — Madinah Buses announces schedule of new 15-route services', url: 'https://saudigazette.com.sa/article/660097/saudi-arabia/madinah-buses-announces-schedule-of-new-15-route-services', date: '2026-03-30' }],
  },
  {
    id: 'transport', icon: 'bus', checked: C,
    title: { ar: 'التنقل داخل المدينة', en: 'Getting around' },
    body: {
      ar: ["أيسر ما يكون التنقل من سكن الأنس بالسيارة أو بتطبيقات النقل؛ فأغلب المعالم على بعد ثلاثة إلى عشرة كيلومترات.", "- حافلات المدينة: خمسة عشر مسارًا، خمسة منها تعمل على مدار الساعة.", "- سيارات الأجرة: اتفق على الأجرة أو استخدم العداد قبل أن تركب.", "- المشي: أجمل ما يكون حول الحرم وعلى جادة قباء."],
      en: ["From UNS, a car or ride-hailing app is the easiest way around; most sights are three to ten kilometres away.", "- Madinah Buses: fifteen routes, five of them around the clock.", "- Taxis: agree the fare, or ask for the meter, before you set off.", "- On foot: loveliest around the Haram and along Jaddat Quba."]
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
      ar: ["يصل القطار المدينة بمكة المكرمة وجدة ومطارها ومدينة الملك عبدالله الاقتصادية.", "- المدينة ↔ مكة: نحو ساعتين إلى ساعتين وثلاثة أرباع.", "- المدينة ↔ مطار جدة: نحو ساعتين.", "احجز من الموقع الرسمي أو تطبيق القطار، وجهّز رقم الجواز أو الإقامة."],
      en: ["The line links Madinah with Makkah, Jeddah and its airport, and King Abdullah Economic City.", "- Madinah ↔ Makkah: roughly two to two and three-quarter hours.", "- Madinah ↔ Jeddah airport: about two hours.", "Book on the official website or the train’s app, with your passport or iqama number to hand."]
    },
    links: [{ label: { ar: 'الحجز الرسمي', en: 'Official booking' }, url: 'https://sar.hhr.sa/' }],
    sources: [{ title: 'Wego — Haramain High Speed Railway guide (updated Oct 2026)', url: 'https://blog.wego.com/haramain-high-speed-railway/', date: '2026-10-12' }],
  },
  {
    id: 'medical', icon: 'stetho', checked: C,
    title: { ar: 'الرعاية الطبية والصيدليات', en: 'Medical care and pharmacies' },
    body: {
      ar: ["أقرب المستشفيات والصيدليات إلى السكن تجدها على الخريطة ضمن «الخدمات». والصيدليات منتشرة، وكثير منها يسهر.", "في الطوارئ اتصل بـ 911 أو توجّه إلى أقرب قسم طوارئ."],
      en: ["The nearest hospitals and pharmacies are on the map, under Services. Pharmacies are everywhere, and many stay open late.", "In an emergency, call 911 or head to the nearest emergency department."]
    },
    sources: [{ title: 'Overture Maps Foundation — Places (release 2026-11-18)', url: 'https://docs.overturemaps.org/guides/places/' }],
  },
  {
    id: 'etiquette', icon: 'info', checked: C,
    title: { ar: 'آداب الزيارة', en: 'Etiquette' },
    body: {
      ar: ["- البس لباسًا محتشمًا، وعلى النساء تغطية الشعر داخل المساجد.", "- اخفض صوتك في المسجد، وتجنّب المزاحمة.", "- التصوير داخل المسجد النبوي مقيّد، فلا تصوّر المصلين.", "- اتبع توجيهات المنظمين ورجال الأمن عند الأبواب والساحات."],
      en: ["- Dress modestly; women cover their hair inside mosques.", "- Speak softly in the mosque, and don’t push in crowds.", "- Photography inside the Prophet’s Mosque is restricted; never photograph worshippers.", "- Follow the stewards and security staff at the gates and courtyards."]
    },
    sources: [{ title: 'General Authority for the Affairs of the Two Holy Mosques', url: 'https://wmn.gov.sa/' }],
  },
  {
    id: 'weather', icon: 'globe', checked: C,
    title: { ar: 'الطقس', en: 'Weather' },
    body: {
      ar: ["صيف المدينة حار جدًا من يونيو إلى سبتمبر، وكثيرًا ما تتجاوز الحرارة أربعين درجة. وشتاؤها معتدل نهارًا بارد ليلًا.", "في الصيف اجعل مشاويرك الخارجية في الصباح الباكر أو بعد العصر، واحمل الماء دائمًا."],
      en: ["Summers, June to September, are fierce, often above 40°C. Winters are mild by day and cool at night.", "In summer keep outdoor plans to early morning or late afternoon, and always carry water."]
    },
    sources: [{ title: 'Wikipedia — Medina (climate)', url: 'https://en.wikipedia.org/wiki/Medina#Climate' }],
  },
  {
    id: 'seasons', icon: 'lantern', checked: C,
    title: { ar: 'رمضان والحج', en: 'Ramadan and Hajj' },
    body: {
      ar: ["في رمضان تتغير مواعيد المطاعم والمحلات ويشتد الزحام في الحرم، ولا سيما في العشر الأواخر. وقبل الحج وبعده تمتلئ المدينة بالحجاج."],
      en: ["In Ramadan, restaurant and shop hours change and the Haram is at its fullest, above all in the last ten nights. Before and after Hajj, the city fills with pilgrims."]
    },
    sources: [{ title: 'Gulf News — Madinah Buses suspends services temporarily for Hajj operations', url: 'https://gulfnews.com/world/gulf/saudi/saudi-arabia-madinah-buses-project-suspends-services-temporarily-for-hajj-operations-1.500552254' }],
  },
  {
    id: 'accessibility', icon: 'family', checked: C,
    title: { ar: 'الإمكانية والوصول والعائلات', en: 'Accessibility and families' },
    body: {
      ar: ["في المسجد النبوي عربات ومداخل مهيأة لكبار السن وذوي الإعاقة؛ اسأل المنظمين عند الباب عن أقربها.", "ومع الأطفال، تجد في الحدائق والمتاحف الحديثة ومزرعة المربد يومًا مريحًا."],
      en: ["The Prophet’s Mosque has wheelchairs and step-free entrances for older and disabled visitors; ask the stewards at the gate for the nearest one.", "With children, the parks, the modern museums and Al-Mirbad Farm make for an easy day."]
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
  { q: { ar: 'هل يستقبل سكن الأنس ضيوفًا الآن؟', en: 'Is UNS Residence open to guests yet?' },
    a: { ar: 'ليس بعد؛ السكن يُجهَّز الآن، وهذا الدليل هديتنا لك حتى يفتح.', en: 'Not yet. The residence is still being prepared; until it opens, this guide is our welcome.' } },
  { q: { ar: 'كم يبعد السكن عن المسجد النبوي؟', en: 'How far is UNS from the Prophet’s Mosque?' },
    a: { ar: 'نحو خمسة كيلومترات، وتتغير مدة الطريق بحسب الزحام وقرب أوقات الصلاة.', en: 'About five kilometres; the drive depends on traffic and how close you are to prayer time.' } },
  { q: { ar: 'كيف أحجز زيارة الروضة؟', en: 'How do I book a Rawdah visit?' },
    a: { ar: 'مجانًا من تطبيق «نسك». التفاصيل في قسم الروضة الشريفة أعلاه.', en: 'For free, in the Nusuk app. See the Rawdah section above.' } },
  { q: { ar: 'هل تحفظون بياناتي؟', en: 'Do you keep my data?' },
    a: { ar: 'لا. ما تحفظه وخطتك يبقيان في متصفحك، ولا نطلب موقعك إلا حين تطلبه أنت.', en: 'No. Your saved places and plan stay in your browser, and we only ask for your location when you do.' } },
];
