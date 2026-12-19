"""The owner's final curated list (message of 2026-12-19, "Final Curated City Guide").

83 places and experiences in six Discover groups, in the owner's order. This list is
the content reference: nothing is added to it here, and places outside it leave
Discover (they stay on the map, in search, or internal, as the owner asked).

This script runs last in run_all.py. It
1. adds the approved places that were missing (sources: the official Visit Madinah
   portal of the Madinah Region Development Authority, booking pages, the venues' own
   link pages and menus, Overture Maps business points, Arab News, local creators);
2. updates existing records where the approved list names them differently;
3. sets every place's layer from the list and writes src/data/curated.json
   (groups and the home "UNS picks"), which the site reads.

Pins: `exact` when a booking page, the venue's own Google Maps link, a Plus Code or a
Google-derived listing gives the point; `area` when only the site or district is known
(the place page then says the pin marks the area). Never invented.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import place

ACC = '2026-12-19'
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', '..', 'src', 'data')
PLACES = os.path.join(DATA, 'places')

def U(url, title, sup=('editorial',)):
    return {'title': title, 'url': url, 'supports': list(sup), 'accessed': ACC}

def VM(slug, title, sup=('editorial', 'hours')):
    return U(f'https://visitmadinahsa.com/ar/destinations/{slug}', f'Visit Madinah (Madinah Region Development Authority) — {title}', sup)

def OV(title):
    return U('https://docs.overturemaps.org/guides/places/', f'Overture Maps Places (release 2026-12-16) — {title}', ('coordinates',))

def O(*pairs):
    return [{'ar': a, 'en': e} for a, e in pairs]

def GM(q):
    from urllib.parse import quote
    return 'https://www.google.com/maps/search/?api=1&query=' + quote(q)

base = dict(lastVerified=ACC, layer='discover')
op = dict(operationalStatus='operating')

# Reference points used for `area` pins (existing, verified records).
AL_HAYY = (24.454471, 39.605062)
QUBA_FRONT = (24.438837, 39.618047)   # Quba City Souq, Plus Code CJQ9+G6M, beside Quba Mosque

# ------------------------------------------------------------------ 1. Destinations
place('milaf-oasis', 'experience', 'واحة ميلاف', 'Milaf Oasis', *QUBA_FRONT, 'derived',
  ('وجهة جديدة بجوار مسجد قباء تجمع معرض الهجرة ومقاهي ومتاجر محلية وساحات مفتوحة بين النخيل.',
   'A new destination beside Quba Mosque that brings together the Hijrah exhibition, cafés, local shops and open squares among palms.'),
  ('تجمع في مشوار واحد زيارة قباء، ومعرض الهجرة، وجلسة مسائية في ساحة مفتوحة. افتُتحت في سبتمبر ٢٠٢٥.',
   'One outing covers Quba, the Hijrah exhibition and an evening in an open square. It opened in September 2025.'),
  [VM('milaf-oasis', 'Milaf Oasis'), U('https://www.tiktok.com/@soonmadinah/video/7551126309330521352', 'soonmadinah (TikTok) — Milaf Oasis opening, Sep 2025')],
  aliases=['Milaf', 'ميلاف', 'واحة ميلاف'], tags=['evening', 'family', 'quba'], pinPrecision='area',
  neighborhood=('قباء', 'Quba'), hours=('مفتوحة على مدار الساعة (بحسب روح المدينة)', 'Open 24 hours (per Visit Madinah)'), hoursChecked=ACC,
  socials=['https://www.instagram.com/milafoasis/', 'https://www.tiktok.com/@milafoasis'],
  inside=O(('معرض الهجرة — على خطى الرسول ﷺ', 'The Hijrah exhibition, In the Footsteps of the Prophet ﷺ'), ('مقاهٍ ومتاجر محلية', 'Cafés and local shops'), ('ساحات وجلسات خارجية', 'Open squares and outdoor seating')),
  bestTime=('العصر وبعد المغرب، مع زيارة مسجد قباء.', 'Late afternoon and after Maghrib, with a visit to Quba Mosque.'),
  when=['afternoon', 'evening', 'night'], setting='both', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', editorialBasis='editorial', **base, **op)

place('al-mustazil-garden', 'historical', 'بستان المستظل وبئر عذق', 'Al-Mustazil Garden & Adhq Well', 24.438564, 39.615807, 'overture',
  ('بستان نخيل غرب مسجد قباء فيه بئر عذق، حيث استراح النبي ﷺ عند وصوله إلى المدينة مهاجرًا.',
   'A palm orchard west of Quba Mosque with the Adhq Well, where the Prophet ﷺ rested when he first reached Madinah.'),
  ('محطة من قصة الهجرة نفسها، ما زالت البئر فيها بالماء، ورُمّم البستان بسور حجري وجلسات وممر قصير.',
   'A stop from the Hijrah story itself: the well still holds water, and the orchard has been restored with a stone wall, seating and a short path.'),
  [VM('adhq-well', 'Adhq Well (Al-Mustazil Garden)'), OV('Bustan AlMustadal & Ethiq Well'), U('https://sabq.org/article/2tjyko3', 'Sabq — Al-Mustazil Garden beside Quba Mosque')],
  aliases=['Bustan al-Mustadhill', 'Adhq', 'Ethq', 'بئر عذق', 'المستظل'], tags=['quba', 'seerah', 'palms'],
  neighborhood=('قباء', 'Quba'), website='http://www.ethqwell.com/',
  hours=('٦ ص – ١١ م (بحسب روح المدينة)', '6am–11pm (per Visit Madinah)'), hoursChecked=ACC, duration=('٢٠–٣٠ دقيقة', '20–30 minutes'),
  bestTime=('الصباح أو العصر، قبل قباء أو بعده.', 'Morning or late afternoon, before or after Quba.'),
  when=['morning', 'afternoon'], setting='outdoor', familyFriendly=True,
  verificationStatus='partially-verified', **base, **op)

place('al-awsiyah-reserve', 'park', 'محمية الأوسية', 'Al-Awsiyah Bird Reserve', 24.4372, 39.6190, 'derived',
  ('أول محمية طيور في المدينة: أكثر من ٣٠٠ طائر من ٢٥ نوعًا في تصميم ريفي يناسب المشي.',
   "Madinah's first bird reserve: over 300 birds of more than 25 species in a rural setting made for walking."),
  ('نزهة هادئة للعائلة والأطفال بجوار قباء، بين الطيور والنخيل.', 'A calm outing for families and children near Quba, among birds and palms.'),
  [VM('al-awsiyah-reserve', 'Al-Awsiyah Reserve', ('editorial',)), U('https://www.tiktok.com/@jed_map/video/7449259131535428872', 'jed_map (TikTok) — Al-Awsiyah reserve next to Quba Mosque')],
  aliases=['Awsiyah', 'Alosia', 'محمية الاوسيه', 'محمية الطيور'], tags=['family', 'children', 'quba', 'nature'], pinPrecision='area',
  neighborhood=('قباء', 'Quba'), socials=['https://www.tiktok.com/@alosia_sam'],
  bestTime=('العصر.', 'Late afternoon.'), when=['afternoon', 'evening'], setting='outdoor', familyFriendly=True, audience=['families', 'children'],
  verificationStatus='needs-verification', **base)

place('awali-al-madinah-farms', 'experience', 'مزارع عالية المدينة', 'Awali Al-Madinah Farms', 24.4560, 39.6245, 'derived',
  ('منطقة مزارع النخيل التاريخية جنوب شرق المسجد النبوي، بنخيل كثيف وجلسات بين المزارع.',
   "The historic palm-farm district south-east of the Prophet's Mosque, with dense palms and places to sit among the farms."),
  ('أقرب ما يكون إلى نخيل المدينة وتمورها في مكانها، على بعد دقائق من الحرم.', "The closest you get to Madinah's palms and dates where they grow, minutes from the Haram."),
  [VM('awali-al-madinah-farms', 'Awali Al-Madinah Farms', ('editorial',))],
  aliases=['Al-Awali', 'Aliya farms', 'العوالي', 'مزارع العالية'], tags=['palms', 'farm', 'nature', 'dates'], pinPrecision='area',
  neighborhood=('العوالي', 'Al-Awali'),
  bestTime=('موسم الرطب صيفًا، أو العصر في بقية العام.', 'Ruttab season in summer, or late afternoon the rest of the year.'),
  when=['morning', 'afternoon'], setting='outdoor', familyFriendly=True,
  verificationStatus='needs-verification', **base)

place('al-matal-al-aziziyah', 'park', 'مطل العزيزية', 'Al-Matal, Al-Aziziyah', 24.453314, 39.548538, 'overture',
  ('مجمع ترفيهي على مرتفع غرب المدينة: ساحات وجلسات مطلة ومسار مشي ودراجات ومقاهٍ ومطاعم.',
   'A leisure complex on high ground in the west of the city: plazas, seating with a view, a walking and cycling track, cafés and restaurants.'),
  ('من أفضل الأماكن لإطلالة مسائية على المدينة وأضوائها، مع خيارات أكل وقهوة في المكان نفسه.', "One of the best spots for an evening view over the city lights, with food and coffee on site."),
  [VM('al-matal-al-aziziyah', 'Al-Matal Al-Aziziyah'), OV('مطل العزيزية')],
  aliases=['Matal', 'Aziziyah lookout', 'المطل', 'مطل العزيزية'], tags=['view', 'evening', 'family'],
  neighborhood=('العزيزية', 'Al-Aziziyah'), socials=['https://www.tiktok.com/@almatal.sa'],
  hours=('مفتوح على مدار الساعة؛ لكل محل مواعيده (بحسب روح المدينة)', 'Open 24 hours; each venue keeps its own hours (per Visit Madinah)'), hoursChecked=ACC,
  bestTime=('بعد المغرب لإطلالة الأضواء.', 'After Maghrib, for the city lights.'), when=['evening', 'night'], setting='outdoor', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', **base, **op)

place('prince-mohammed-park', 'park', 'حديقة الأمير محمد بن عبدالعزيز', 'Prince Mohammed bin Abdulaziz Park', 24.525707, 39.588238, 'overture',
  ('حديقة واسعة قرب جبل أحد على الدائري، بمسطحات خضراء وإطلالات ومقاهٍ وألعاب أطفال وحظائر للأرانب والطيور.',
   'A large park near Mount Uhud on the ring road, with lawns, views, cafés, play areas and rabbit and bird enclosures.'),
  ('من أجمل حدائق المدينة لعصرية عائلية، والدخول مجاني.', "One of the city's finest parks for a family afternoon, and entry is free."),
  [VM('prince-mohammed-bin-abdulaziz-park', 'Prince Mohammed bin Abdulaziz Park', ('editorial', 'prices')), OV('حديقة الامير محمد بن عبدالعزيز')],
  aliases=['PMBA Park', 'حديقة الأمير محمد'], tags=['family', 'children', 'nature', 'uhud'], priceRange='free',
  neighborhood=('أحد', 'Uhud'),
  bestTime=('العصر إلى ما بعد المغرب.', 'Late afternoon into the evening.'), when=['afternoon', 'evening'], setting='outdoor', familyFriendly=True, audience=['families', 'children'],
  verificationStatus='partially-verified', **base, **op)

place('palm-oasis', 'experience', 'واحة النخيل', 'Palm Oasis farm', 24.4762, 39.6338, 'derived',
  ('مزرعة نخيل بأجواء ريفية حقيقية خلف مستشفى الحياة الوطني، فيها مقهى «كيلة مدينية».',
   'A palm farm with a real rural feel behind Al-Hayat National Hospital, home to the Kaila Madiniya café.'),
  ('جلسة بين النخيل داخل المدينة، من الصباح الباكر إلى ما بعد منتصف الليل.', 'A seat among palms inside the city, from early morning until after midnight.'),
  [VM('palm-oasis', 'Palm Oasis'), U('https://www.tiktok.com/@osamajamal.m/video/7488710420706905364', 'Osama Jamal (TikTok) — Kaila Madiniya inside Palm Oasis farm, behind Al-Hayat National Hospital', ('editorial', 'hours'))],
  aliases=['Wahat Al-Nakhil', 'واحة النخيل', 'مزرعة واحة النخيل'], tags=['palms', 'farm', 'coffee'], pinPrecision='area',
  googleMapsUrl='https://maps.app.goo.gl/MWHN1iRNa576tL3N9',
  hours=('٦:٣٠ ص – ١:٣٠ ل (بحسب روح المدينة)', '6:30am–1:30am (per Visit Madinah)'), hoursChecked=ACC,
  bestTime=('الصباح الباكر أو المساء.', 'Early morning or evening.'), when=['morning', 'evening', 'night'], setting='outdoor', familyFriendly=True,
  verificationStatus='partially-verified', **base, **op)

# ------------------------------------------------------------------ 3. Experiences
place('dar-al-qalam', 'museum', 'دار القلم — مركز الأمير محمد بن سلمان العالمي للخط العربي', 'Dar Al-Qalam — Prince Mohammed bin Salman Global Center for Arabic Calligraphy', 24.4672132, 39.6024496, 'official',
  ('مركز للخط العربي في المناخة: مخطوطات نادرة وأعمال خطية معروضة وتجارب رقمية تفاعلية.',
   'A centre for Arabic calligraphy in Al-Manakhah: rare manuscripts, calligraphy works and interactive digital displays.'),
  ('ترى فيه الخط العربي من المخطوطة إلى الشاشة، قرب المسجد النبوي، والدخول مجاني بحجز مسبق.',
   "Arabic script from manuscript to screen, close to the Prophet's Mosque, free with a booking."),
  [VM('prince-mohammed-bin-salman-global-center-for-arabic-calligraphy', 'Dar Al-Qalam'),
   U('https://webook.com/ar/experiences/the-prince-mohammed-bin-salman-global-center-for-arabic-calligraphy-museum-1', 'webook — Calligraphy Center museum tickets (address, coordinates, free entry)', ('coordinates', 'prices', 'booking')),
   U('https://cdn.saudigazette.com.sa/article/657635/SAUDI-ARABIA/Prince-Mohammed-bin-Salman-Global-Center-for-Arabic-Calligraphy-opens-in-Madinah', 'Saudi Gazette — the center opens in Madinah (Dec 2025)')],
  aliases=['Dar al-Qalam', 'دار القلم', 'مركز الخط العربي', 'calligraphy'], tags=['culture', 'museum', 'near-haram'], priceRange='free',
  neighborhood=('المناخة', 'Al-Manakhah'), address=('٢١٠٤ طريق السلام، المناخة', '2104 As Salam Rd, Al-Manakhah'),
  bookingUrl='https://webook.com/ar/experiences/the-prince-mohammed-bin-salman-global-center-for-arabic-calligraphy-museum-1', reservation='required',
  reservationNote=('الدخول مجاني بتذكرة تُحجز عبر webook.', 'Entry is free with a ticket booked on webook.'),
  hours=('٩ ص – ١٢ ل (بحسب روح المدينة)', '9am–midnight (per Visit Madinah)'), hoursChecked=ACC, duration=('ساعة تقريبًا', 'About an hour'),
  when=['morning', 'afternoon', 'evening'], setting='indoor', familyFriendly=True,
  verificationStatus='verified', **base, **op)

place('dhat-nakhl-museum', 'museum', 'متحف ذات نخل', 'Dhat Nakhl Museum', 24.406688, 39.700703, 'official',
  ('متحف تفاعلي عن النخلة والتمر في المدينة: نحو ٩٠ قطعة نادرة ومخطوطات ورسوم رحالة في خمس قاعات.',
   "An interactive museum of the palm and the date in Madinah: about 90 rare pieces, manuscripts and travellers' drawings in five halls."),
  ('أول متحف سعودي عن تاريخ النخيل، ويكمل زيارة سوق التمور المركزي.', "Saudi Arabia's first museum of the palm, and a natural pair with the central dates market."),
  [VM('dhat-nakhl-museum', 'Dhat Nakhl Museum', ('editorial',)),
   U('https://linktr.ee/ThatNakhl', 'Dhat Nakhl Museum — official link page (tickets, Plus Code CP42+M7G)', ('coordinates', 'booking')),
   U('https://www.alarabiya.net/saudi-today/2025/09/12/ذات-نخل-اول-متحف-سعودي-يستعرض-تاريخ-النخيل-في-المدينة-المنورة-', 'Al Arabiya — Dhat Nakhl, the first Saudi museum of the palm (Sep 2025)')],
  aliases=['That Nakhl', 'ذات نخل', 'متحف النخلة'], tags=['culture', 'museum', 'dates'],
  googleMapsUrl='https://maps.app.goo.gl/8S8hmzQBnSY5q4eU9',
  bookingUrl='https://visitmadinahsa.com/sa-ar/experiences/lmdyn-lmnor/tours/individual-entry-ticket', reservation='required',
  reservationNote=('تذكرة الدخول من منصة روح المدينة.', 'Entry tickets are sold on the Visit Madinah platform.'), duration=('ساعة تقريبًا', 'About an hour'),
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True,
  verificationStatus='partially-verified', **base, **op)

place('hijrah-exhibition', 'museum', 'معرض الهجرة — على خطى الرسول ﷺ', 'Hijrah Exhibition — In the Footsteps of the Prophet ﷺ', 24.4386, 39.6176, 'derived',
  ('معرض تفاعلي في واحة ميلاف بجوار قباء يروي رحلة الهجرة في ١٤ محطة، بأعمال فنية وتجربة واقع افتراضي.',
   'An interactive exhibition at Milaf Oasis beside Quba that tells the Hijrah journey in 14 stations, with artworks and a virtual-reality experience.'),
  ('تمشي الطريق من مكة إلى المدينة محطةً محطة، على بعد خطوات من أول مسجد في الإسلام.', 'You walk the road from Makkah to Madinah station by station, steps from the first mosque in Islam.'),
  [VM('hijrah-exhibition-in-the-footsteps-of-the-messenger', 'Hijrah Exhibition'),
   U('https://www.okaz.com.sa/local/na/2236003', 'Okaz — the Hijrah exhibition opens in Madinah next to Quba Mosque (Feb 2026)'),
   U('https://www.ithra.com/ar/special-programs/hijrah-exhibit', 'Ithra — Hijrah: In the Footsteps of the Prophet (programme page)')],
  aliases=['Hijra exhibit', 'معرض الهجرة', 'على خطى الرسول', 'إثراء'], tags=['culture', 'museum', 'quba', 'seerah'], pinPrecision='area',
  neighborhood=('قباء — واحة ميلاف', 'Quba — Milaf Oasis'),
  hours=('٩ ص – ٧ م (بحسب روح المدينة)', '9am–7pm (per Visit Madinah)'), hoursChecked=ACC, duration=('ساعة إلى ساعة ونصف', '1 to 1½ hours'),
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True,
  verificationStatus='partially-verified', **base, **op)

place('tomah-madani-table', 'experience', 'تجربة المائدة المدينية في طُعمة', "Madani table experience at To'mah", 24.440297, 39.662988, 'google-maps-link',
  ('تجربة تذوق تُحجز مسبقًا في مطعم طُعمة: سلطة ومشروب ورز بالدجاج وإدام وحلى على الطريقة المدينية.',
   "A pre-booked tasting at To'mah: salad, drink, rice with chicken, a Madani stew and dessert."),
  ('تعريف كامل بأكل أهل المدينة في جلسة واحدة، بديكور يستعيد بيوت المدينة القديمة.', "A full introduction to how Madinah families eat, in one sitting, in a room styled after the city's old houses."),
  [U('https://visitmadinahsa.com/sa-en/experiences/almadinah-almunawarah/tours/a-culinary-journey-through-authentic-madini-flavors-at-tomah-restaurant', "Visit Madinah — A culinary journey through authentic Madini flavours at To'mah", ('editorial', 'prices', 'booking')),
   U('https://linktr.ee/Tomah.sa', "To'mah — official link page (menu, reservations)", ('booking',))],
  aliases=['Tomah', "To'mah", 'طعمة', 'تجربة طعمة', 'ورشة طعمة'], tags=['madani-food', 'culture'],
  neighborhood=('مهزور', 'Mahzur'), bookingUrl='https://visitmadinahsa.com/sa-en/experiences/almadinah-almunawarah/tours/a-culinary-journey-through-authentic-madini-flavors-at-tomah-restaurant', reservation='required',
  reservationNote=('تُحجز عبر منصة روح المدينة؛ تبدأ من ٢٣٣٫١٠ ريال وتستغرق نحو ٣ ساعات (بحسب صفحة الحجز، ديسمبر ٢٠٢٦).', 'Booked on Visit Madinah; from SAR 233.10, about 3 hours (per the booking page, December 2026).'),
  duration=('نحو ٣ ساعات', 'About 3 hours'), when=['afternoon', 'evening'], setting='indoor', familyFriendly=True,
  notes='Owner listed "cooking workshop at To\'mah". No public source shows a cooking class; the bookable experience is a guided Madani tasting meal. Reported to the owner.',
  verificationStatus='partially-verified', **base, **op)

place('city-sightseeing-madinah', 'experience', 'الباص السياحي — سيتي سايتسيينغ المدينة', 'City Sightseeing Madinah (hop-on hop-off bus)', 24.472561, 39.611553, 'overture',
  ('حافلة سياحية مكشوفة بنظام اصعد وانزل، تمر بأبرز معالم المدينة مع شرح صوتي بعدة لغات.',
   "An open-top hop-on hop-off bus that passes the city's main landmarks with audio commentary in several languages."),
  ('أسهل طريقة لرؤية قباء وأحد والقبلتين في يوم واحد دون سيارة.', 'The easiest way to see Quba, Uhud and Al-Qiblatayn in one day without a car.'),
  [U('https://www.csmadinah.com/', 'City Sightseeing Madinah — official site', ('editorial', 'booking')), OV('City Sightseeing Al Madinah'),
   U('https://blog.csmadinah.com/top-10-restaurants-on-sultanah-road-madinah/', 'City Sightseeing Madinah blog (operator)', ('editorial',))],
  aliases=['Hop on hop off', 'City Sightseeing', 'الباص السياحي', 'باص المدينة'], tags=['family', 'first-visit'],
  website='https://www.csmadinah.com/', bookingUrl='https://www.csmadinah.com/', reservation='recommended',
  reservationNote=('التذاكر والمسارات والمواعيد في الموقع الرسمي.', 'Tickets, routes and times are on the official site.'),
  duration=('من ساعتين إلى يوم كامل', 'Two hours to a full day'), when=['morning', 'afternoon', 'evening'], setting='outdoor', familyFriendly=True, audience=['families', 'pilgrims', 'elderly'],
  verificationStatus='partially-verified', **base, **op)

# ------------------------------------------------------------------ 4. Shopping
place('suwaiqa-market', 'market', 'سوق سويقة', 'Suwayqah Market', 24.4535, 39.6310, 'derived',
  ('سوق تراثي للحرف اليدوية ومنتجات الأسر المنتجة، يحمل اسم أحد أقدم أسواق المدينة.',
   "A heritage market of handicrafts and home-made products by local families, named after one of the city's oldest markets."),
  ('هدايا مصنوعة في المدينة بأيدي أهلها، بدل الهدايا المستوردة حول الحرم.', 'Gifts made in Madinah by its own people, instead of the imported souvenirs around the Haram.'),
  [VM('suwayqah-market', 'Suwayqah Market', ('editorial',)), U('https://www.tiktok.com/@med.loc/video/7390883513706368274', 'med.loc (TikTok) — Suwayqah market at King Fahd Park, next to Madinah Arts Center (Jul 2024)')],
  aliases=['Suwaiqa', 'Suwayqah', 'سويقة'], tags=['gifts', 'crafts', 'family'], pinPrecision='area',
  neighborhood=('حديقة الملك فهد', 'King Fahd Park'),
  bestTime=('العصر وبعد المغرب.', 'Late afternoon and evening.'), when=['afternoon', 'evening'], setting='outdoor', familyFriendly=True,
  notes='Visit Madinah places the historic Suwayqah west of the Haram; the current crafts market runs beside Madinah Arts Center in King Fahd Park (creator video 2024). Pin = area; confirm on site.',
  verificationStatus='needs-verification', **base)

place('tabbakha-market', 'market', 'سوق الطباخة', 'Al-Tabbakha food market', 24.461237, 39.611609, 'derived',
  ('سوق شعبي مسقوف لأكلات المدينة، بأكثر من ٤٠ محلًا: هريس وشوربة حب وكبدة ومنتو ورز بأنواعه.',
   "A covered popular market of Madinah dishes with over 40 shops: harees, grain soup, liver, mantu and every kind of rice."),
  ('أقرب تجربة لأكل المدينة الشعبي قرب الحرم، وتزدحم في رمضان قبل الإفطار وبعد التراويح.', "The most authentic taste of the city's street food near the Haram; it fills up in Ramadan before iftar and after taraweeh."),
  [VM('at-tabbakhah-market', 'Al-Tabbakhah Market'), U('https://www.al-madina.com/article/925630', 'Al-Madina — Al-Tabbakha market, popular Madani dishes (Mar 2025)', ('editorial', 'address'))],
  aliases=['Tabbakha', 'Souq al-Khan', 'الطباخة', 'سوق الخان'], tags=['madani-food', 'budget', 'near-haram'], pinPrecision='area',
  neighborhood=('المغاربة — طريق قربان', 'Al-Mugharibah, Qurban Rd'),
  hours=('على مدار الساعة؛ لكل محل مواعيده (بحسب روح المدينة)', 'Around the clock; each shop keeps its own hours (per Visit Madinah)'), hoursChecked=ACC,
  order=O(('الهريس', 'Harees'), ('شوربة الحب', 'Grain soup (shorbat al-hab)'), ('المنتو واليغمش', 'Mantu and yaghmash'), ('الكبدة والمقلقل', 'Liver and muqalqal')),
  when=['evening', 'night'], setting='indoor', familyFriendly=True,
  verificationStatus='partially-verified', **base, **op)

place('al-urubah-boulevard', 'mall', 'بوليفارد العروبة', 'Al-Urubah Boulevard', 24.4937, 39.5952, 'derived',
  ('وجهة مفتوحة مساحتها ١٠ آلاف م² مقابل النور مول، بواجهات خضراء ومطاعم ومقاهٍ وساحات للفعاليات.',
   'A 10,000 m² open-air destination opposite Al-Noor Mall, with green façades, restaurants, cafés and event spaces.'),
  ('مشوار مسائي سهل للعائلة يجمع الأكل والقهوة والمشي في مكان واحد.', 'An easy family evening with food, coffee and a stroll in one place.'),
  [VM('al-urubah-boulevard', 'Al-Urubah Boulevard', ('editorial', 'address')), U('https://www.tiktok.com/@med_cafes/video/7393084249223515399', 'med_cafes (TikTok) — Swiss Butter opens at Al-Urubah Boulevard')],
  aliases=['Al-Oroba Boulevard', 'Orouba', 'العروبة', 'بوليفارد العروبه'], tags=['evening', 'family', 'dining'], pinPrecision='area',
  neighborhood=('الراية — طريق الملك عبدالله', 'Al-Raya, King Abdullah Rd'),
  bestTime=('بعد المغرب.', 'After Maghrib.'), when=['evening', 'night'], setting='outdoor', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', **base, **op)

# ------------------------------------------------------------------ 5. Restaurants
place('zaman-jaddi', 'restaurant', 'زمان جَدّي', 'Zaman Jaddi', 24.4335042, 39.6554209, 'google-maps-link',
  ('مطعم مديني يقدّم الأكلات التراثية بوصفات قديمة، في جلسات تستعيد بيوت المدينة.',
   "A Madani restaurant serving heritage dishes from old family recipes, in rooms styled after the city's old houses."),
  ('من أوضح عناوين الأكل المديني التراثي، ويذكره رواده بالسليق المديني.', 'One of the clearest addresses for traditional Madani food; regulars single out the Madani saleeg.'),
  [U('https://visitsaudi.com/en/madinah/attractions/zaman-jaddi', 'Visit Saudi — Zaman Jaddi', ('editorial', 'hours')),
   U('https://linktr.ee/zaman.jadi', 'Zaman Jaddi — official link page (Google Maps location, menu)', ('coordinates', 'menu')),
   U('https://www.tiktok.com/@aidoadvisor/video/7378414242912849159', 'aidoadvisor (TikTok) — Zaman Jaddi, Madani saleeg')],
  aliases=['Zaman Jadi', 'زمان جدي'], tags=['madani-food', 'dinner', 'family'], sub='Madani heritage food',
  socials=['https://www.instagram.com/zaman_jadi/'], googleMapsUrl='https://www.google.com/maps/search/?api=1&query=24.4335042,39.6554209',
  order=O(('السليق المديني', 'Madani saleeg')),
  hours=('٥ م – ٣ ص يوميًا (بحسب Visit Saudi)', '5pm–3am daily (per Visit Saudi)'), hoursChecked=ACC,
  when=['evening', 'night'], setting='indoor', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='verified', editorialBasis='visitor-reported', **base, **op)

place('rif-abu-asid', 'restaurant', 'ريف أبو أسيد', 'Reef Abu Usaid', 24.427708, 39.648643, 'overture',
  ('فطور شعبي مديني بجلسات ريفية بين المزارع، قريب من سكن الأنس.', 'A traditional Madani breakfast in rural farm seating, close to UNS Residence.'),
  ('يذكره صناع المحتوى المحليون بين أطيب فطور شعبي في المدينة.', "Local creators name it among the city's best traditional breakfasts."),
  [OV('مطعم أبو أسيد'), U('https://www.tiktok.com/@drabuosaid/video/7312145498025037064', 'Abu Usaid (official TikTok) — Reef Abu Usaid'),
   U('https://www.tiktok.com/@travellerwalaa/video/7455639124645612818', 'travellerwalaa (TikTok) — Abu Usaid breakfast')],
  aliases=['Abu Usaid', 'Abu Asid', 'أبو أسيد', 'ابو اسيد'], tags=['breakfast', 'madani-food', 'near-uns'], sub='Madani breakfast',
  socials=['https://www.instagram.com/drabuosaid', 'https://www.tiktok.com/@drabuosaid'],
  googleMapsUrl=GM('ريف أبو أسيد المدينة المنورة'),
  bestTime=('الصباح.', 'Morning.'), when=['morning'], setting='outdoor', familyFriendly=True,
  verificationStatus='partially-verified', editorialBasis='visitor-reported', **base)

place('dar-basma', 'restaurant', 'دار بسمة', 'Dar Basma', *AL_HAYY, 'derived',
  ('مطعم الأكل الحساوي بلمسة معاصرة، فرعه في مشروع «الحي» بالمغيسلة، بجلسات للعائلات والمجموعات.',
   'Al-Ahsa cooking with a contemporary touch, with a branch inside Al-Hayy in Al-Mughaisilah and seating for families and groups.'),
  ('من أشهر مطاعم الأحساء، وفرعه هنا داخل بيوت المغيسلة المرممة قرب الحرم.', "One of Al-Ahsa's best-known restaurants, here inside the restored houses of Al-Mughaisilah near the Haram."),
  [VM('dar-basma', 'Dar Basma', ('editorial', 'booking'))],
  aliases=['دار بسمه', 'Dar Basmah'], tags=['dinner', 'family', 'al-hayy'], sub='Al-Ahsa cuisine', pinPrecision='area',
  neighborhood=('المغيسلة — مشروع الحي', 'Al-Mughaisilah, Al-Hayy'), socials=['https://www.tiktok.com/@darbasma.sa'],
  bookingUrl='https://www.foodbooking.com/ordering/restaurant/menu/reservation?restaurant_uid=ae1b6bda-45ac-4d96-b9dd-650d8d06a447&reservation=true', reservation='recommended',
  when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', **base, **op)

place('mandi-bakran', 'restaurant', 'مندي بكران', 'Mandi Bakran', 24.444929, 39.623955, 'overture',
  ('مطعم مندي ومطبخ للمناسبات قرب قباء، معروف بلحم المندي وأرزه.', 'A mandi restaurant and event kitchen near Quba, known for its mandi lamb and rice.'),
  ('خيار مدينيّ مشهور للغداء الجماعي والعزائم.', 'A well-known local choice for group lunches and gatherings.'),
  [OV('مطبخ ومطعم بكران'), U('https://www.tiktok.com/@shwail26/video/7564831067501366536', 'shwail26 (TikTok) — Bakran among Madani restaurants')],
  aliases=['Bakran', 'بكران', 'مطبخ بكران'], tags=['lunch', 'madani-food', 'groups'], sub='Mandi',
  googleMapsUrl=GM('مندي بكران المدينة المنورة'),
  order=O(('مندي اللحم', 'Lamb mandi')), when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', editorialBasis='visitor-reported', **base)

place('al-rusafa-safiyyah', 'restaurant', 'مطعم الرصافة (متحف وبستان الصافية)', 'Al Rusafa (As-Safiyyah Museum & Park)', 24.4674, 39.6145, 'derived',
  ('مطعم مأكولات شرقية بجلسات داخلية وخارجية وقسم للعائلات؛ فرعه في بستان الصافية الأقرب للحرم.',
   'An Arabic grill restaurant with indoor and outdoor seating and a family section; its As-Safiyyah Park branch is the closest to the Haram.'),
  ('غداء أو عشاء في حديقة الصافية نفسها، بعد زيارة المتحف.', 'Lunch or dinner inside As-Safiyyah Park itself, after the museum.'),
  [U('https://www.tiktok.com/@osamajamal.m/video/7434218849786006801', 'Osama Jamal (TikTok) — Al Rusafa: branches (Al-Jurf, Quba Boulevard, As-Safiyyah), hours', ('editorial', 'hours')),
   U('https://www.tiktok.com/@rusafarestaurant', 'Al Rusafa — official TikTok')],
  aliases=['Rusafa', 'الرصافة'], tags=['dinner', 'family', 'near-haram'], sub='Arabic grill', pinPrecision='area',
  neighborhood=('متحف وبستان الصافية', 'As-Safiyyah Museum & Park'), socials=['https://www.tiktok.com/@rusafarestaurant'],
  hours=('فرع الصافية: ١ ظ – ١٢ ل (بحسب أسامة جمال)', 'As-Safiyyah branch: 1pm–midnight (per Osama Jamal)'), hoursChecked=ACC,
  when=['afternoon', 'evening'], setting='both', familyFriendly=True, audience=['families', 'groups'],
  verificationStatus='partially-verified', editorialBasis='visitor-reported', **base, **op)

place('into-sushi', 'restaurant', 'إنتو سوشي', 'Into Sushi', AL_HAYY[0] + 0.0004, AL_HAYY[1] + 0.0003, 'derived',
  ('سوشي ومطبخ ياباني داخل بيت تراثي في مشروع «الحي» بالمغيسلة.', 'Sushi and Japanese cooking inside a heritage house in Al-Hayy, Al-Mughaisilah.'),
  ('بدأ عربة طعام وصار عنوانًا للسوشي في المدينة، والجلسة هنا في بيت مديني قديم.', 'It started as a food truck and became a sushi address in the city; here you eat in an old Madani house.'),
  [VM('into-sushi', 'Into Sushi', ('editorial',)), U('https://linktr.ee/into_sushi', 'Into Sushi — official link page (menu, reservations, address)', ('address', 'menu', 'booking')),
   U('https://www.tiktok.com/@madinahfoodies/video/7343698832078703892', 'madinahfoodies (TikTok) — Into Sushi, Al-Mughaisilah branch')],
  aliases=['انتو سوشي', 'Into sushi'], tags=['dinner', 'al-hayy'], sub='Japanese', pinPrecision='area',
  neighborhood=('المغيسلة — مشروع الحي', 'Al-Mughaisilah, Al-Hayy'), address=('شارع راشد بن المعلى، المغيسلة', 'Rashid bin Almaali St, Al-Mughaisilah'),
  socials=['https://instagram.com/Into_sushi', 'https://tiktok.com/@into.sushi'], googleMapsUrl='https://maps.app.goo.gl/BQMPQxGnawP7USDK7',
  reservation='recommended', reservationNote=('الحجز عبر واتساب المطعم (من صفحة روابطه).', "Book through the restaurant's WhatsApp (from its link page)."),
  when=['afternoon', 'evening'], setting='indoor',
  verificationStatus='partially-verified', **base, **op)

place('ulus-turkish', 'restaurant', 'مطعم أولوس التركي', 'Ulus Turkish Restaurant', 24.485073, 39.57756, 'overture',
  ('مطبخ تركي على بوليفارد الرِّواق قرب مسجد القبلتين: لحم بعجين وبيدا ومشاوي وحلويات تركية، من الفطور حتى آخر الليل.',
   'Turkish cooking on Arriwaq Boulevard near Al-Qiblatayn Mosque: lahmacun, pide, grills and Turkish sweets, from breakfast to late night.'),
  ('مراجعة «عرب نيوز» (أبريل ٢٠٢٦) تمتدح اللحم بعجين والبيدا، والجلسة على السطح.', 'Arab News (April 2026) singles out the lahmacun and pide, and the rooftop terrace.'),
  [U('https://www.arabnews.com/food-health/where-we-are-going-today-ulus-authentic-taste-of-turkish-cuisine-in-madinah-2639136', 'Arab News — Where we are going today: Ulus (7 Apr 2026)', ('editorial', 'hours', 'address')), OV('Ulus restaurant مطعم أولوس التركي')],
  aliases=['Ulus', 'أولوس', 'اولوس'], tags=['breakfast', 'dinner', 'family'], sub='Turkish',
  neighborhood=('القبلتين', 'Al-Qiblatayn'), address=('بوليفارد الرواق قرب مسجد القبلتين', 'Arriwaq Boulevard, near Al-Qiblatayn Mosque'),
  googleMapsUrl=GM('Ulus restaurant مطعم أولوس التركي المدينة'),
  order=O(('اللحم بعجين', 'Lahmacun'), ('بيدا الجبن واللحم', 'Cheese and beef pide'), ('أضنة كباب', 'Adana kebab'), ('منملة وحلويات تركية', 'Menemen and Turkish desserts')),
  hours=('٦:٣٠ ص – ٢ ص (بحسب عرب نيوز، أبريل ٢٠٢٦)', '6:30am–2am (per Arab News, April 2026)'), hoursChecked='2026-04-07', reservation='not-needed',
  when=['morning', 'evening', 'night'], setting='both', familyFriendly=True,
  verificationStatus='partially-verified', editorialBasis='visitor-reported', **base, **op)

place('mild', 'restaurant', 'مايلد', 'Mild', 24.423386, 39.638031, 'overture',
  ('مطعم ومقهى عصري للفطور والغداء: شكشوكة وفلافل وفوكاتشيا وقهوة، يفتح من السابعة صباحًا.',
   'A modern restaurant-café for breakfast and lunch: shakshuka, falafel, focaccia and coffee, open from 7am.'),
  ('تصميم هادئ وتقديم أنيق، وقريب من سكن الأنس.', 'A calm design, careful plating, and close to UNS Residence.'),
  [OV('Mild (mildsaudi.com)'), U('https://www.tiktok.com/@itsisraa8/video/7352247132788739329', 'itsisraa8 (TikTok) — Mild: shakshuka, falafel, focaccia'),
   U('https://www.tiktok.com/@tammny6/video/7502889980885355794', 'tammny6 (TikTok) — Mild opens at 7am', ('editorial', 'hours'))],
  aliases=['مايلد', 'Mild Saudi'], tags=['breakfast', 'brunch', 'near-uns'], sub='Modern brunch', website='https://www.mildsaudi.com/',
  googleMapsUrl=GM('Mild restaurant Madinah'),
  order=O(('الشكشوكة', 'Shakshuka'), ('الفلافل', 'Falafel'), ('الفوكاتشيا', 'Focaccia')),
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True,
  verificationStatus='partially-verified', editorialBasis='visitor-reported', **base, **op)

# ------------------------------------------------------------------ 6. Cafés and sweets
place('coffematics', 'cafe', 'كوفيماتكس', 'Coffematics', 24.488247, 39.569828, 'overture',
  ('مقهى قهوة مختصة قرب الجامعة الإسلامية بقائمة واسعة: تركي وآيس دريب وكورتادو وماتشا، مع براونيز وكوكيز.',
   'A specialty café near the Islamic University with a wide menu: Turkish coffee, ice drip, cortado and matcha, with brownies and cookies.'),
  ('أجواء ودودة وقائمة تناسب كل ذوق، وله فرع قرب قباء.', 'A friendly room and a menu for every taste; there is also a branch near Quba.'),
  [U('https://www.listmag.com/en/eat-and-drink/casual/best-cafes-medina-madinah', 'List Magazine — Best cafés in Madinah'), OV('Coffematics')],
  aliases=['كوفيماتكس', 'Coffee matics'], tags=['coffee'], sub='Specialty coffee', website='https://coffematics.com/', socials=['https://www.instagram.com/coffematics'],
  order=O(('الآيس دريب', 'Ice drip'), ('الكورتادو', 'Cortado'), ('البراونيز', 'Brownies')),
  when=['morning', 'evening'], setting='indoor', verificationStatus='partially-verified', editorialBasis='visitor-reported', **base, **op)

place('tols-coffee', 'cafe', 'تولز للقهوة المختصة', 'TOLS Specialty Coffee', 24.43372, 39.657349, 'overture',
  ('مقهى قهوة مختصة صغير يقصده محبو القهوة المقطرة والإسبريسو.', 'A small specialty café that coffee lovers seek out for filter and espresso.'),
  ('من أعلى المقاهي تقييمًا لدى رواد القهوة المختصة في المدينة.', "Among the city's highest-rated cafés with specialty-coffee regulars."),
  [OV('TOLS | تولز - Specialty Coffee'), U('https://tols.sa', 'TOLS — official site')],
  aliases=['تولز', 'Tols'], tags=['coffee'], sub='Specialty coffee', website='https://tols.sa',
  when=['morning', 'evening'], setting='indoor', verificationStatus='needs-verification', editorialBasis='visitor-reported', **base)

place('bloom-roastery', 'cafe', 'بلوم روستري', 'Bloom Roastery', 24.484434, 39.572758, 'overture',
  ('محمصة ومقهى قهوة مختصة في سلطانة، تحمّص حبوبها وتبيعها.', 'A specialty roastery-café in Sultana that roasts and sells its own beans.'),
  ('محمصة محلية يحبها رواد القهوة، وتصلح لشراء البن هدية.', 'A local roaster coffee regulars love, and a good place to buy beans as a gift.'),
  [OV('Bloom Roastery (br.sa.com)'), U('http://www.br.sa.com/', 'Bloom Roastery — official site')],
  aliases=['بلوم', 'Bloom'], tags=['coffee'], sub='Roastery', website='http://www.br.sa.com/',
  when=['morning', 'evening'], setting='indoor', verificationStatus='partially-verified', editorialBasis='visitor-reported', **base)

place('8oz-coffee', 'cafe', 'ايت أونز', '8oz Coffee', 24.429596, 39.603909, 'overture',
  ('سلسلة مقاهٍ محلية واسعة معروفة باللاتيه بالفستق وحلاها: كيكة العسل وكيكة الحليب بالزعفران وبابكا الشوكولاتة.',
   'A local café chain with large rooms, known for its pistachio latte and desserts: honey cake, saffron milk cake and chocolate babka.'),
  ('جلسات واسعة تناسب المجموعات، وحلا يستحق الزيارة بحد ذاته.', 'Roomy seating for groups, and desserts worth the trip on their own.'),
  [U('https://www.listmag.com/en/eat-and-drink/casual/best-cafes-medina-madinah', 'List Magazine — Best cafés in Madinah (8Oz Coffee)'), OV('8oZ')],
  aliases=['8 oz', 'ايت اونز', '8Oz'], tags=['coffee', 'dessert'], sub='Coffee and desserts', socials=['https://www.instagram.com/8ozcafe'],
  order=O(('لاتيه الفستق', 'Pistachio latte'), ('كيكة العسل', 'Honey cake'), ('كيكة الحليب بالزعفران', 'Saffron milk cake')),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, verificationStatus='needs-verification', editorialBasis='visitor-reported', **base)

place('jiran-cafe', 'cafe', 'جيران كافيه', 'Jiran (Neighbors) Café', 24.446095, 39.668137, 'overture',
  ('مقهى قهوة مختصة داخل حي سكني، بطابقين وجلسات خارجية.', 'A specialty café tucked into a residential street, on two floors with outdoor seating.'),
  ('أجواء حيّ هادئة بعيدًا عن الطرق الرئيسية، ويحبه صناع المحتوى المحليون.', 'A quiet neighbourhood feel away from the main roads, much liked by local creators.'),
  [OV('جيران cafe'), U('https://www.tiktok.com/@osamajamal.m/video/7584512125968665876', 'Osama Jamal (TikTok) — Jiran (Neighbors) Café: indoor and outdoor seating')],
  aliases=['جيران', 'Neighbors Cafe', 'Jiran'], tags=['coffee'], sub='Specialty coffee', socials=['https://www.instagram.com/neighborscafeksa'],
  when=['morning', 'evening'], setting='both', verificationStatus='partially-verified', editorialBasis='visitor-reported', **base)

place('taqmira', 'cafe', 'تقميرة', 'Taqmira', AL_HAYY[0] - 0.0003, AL_HAYY[1] + 0.0004, 'derived',
  ('مقهى ومخبز ومطعم مديني في مشروع «الحي» بالمغيسلة: فطور ونواشف مدينية وقهوة ومخبوزات.',
   'A Madani café, bakery and kitchen in Al-Hayy, Al-Mughaisilah: breakfast, Madani nawashif, coffee and baked goods.'),
  ('من أول المحلات التي أعادت الحياة لبيوت المغيسلة، ويُفضَّل الحجز.', "One of the first places to bring Al-Mughaisilah's old houses back to life; booking is advised."),
  [VM('tagmeerah', 'Tagmeerah', ('editorial', 'booking')), U('https://www.tiktok.com/@madinahfoodies/video/7385498589402762503', 'madinahfoodies (TikTok) — Taqmira café and bakery at Al-Hayy, book on MyTable')],
  aliases=['Tagmeerah', 'Taqmeera', 'تقميره'], tags=['breakfast', 'coffee', 'al-hayy', 'madani-food'], sub='Café and bakery', pinPrecision='area',
  neighborhood=('المغيسلة — مشروع الحي', 'Al-Mughaisilah, Al-Hayy'), socials=['https://www.tiktok.com/@taqmera'],
  bookingUrl='https://mytable.sa/widget/reservation/?rid=1742&lang=en', reservation='recommended',
  when=['morning', 'evening'], setting='both', familyFriendly=True, verificationStatus='partially-verified', **base, **op)

place('kaila-madiniya', 'cafe', 'كيلة مدينية', 'Kaila Madiniya', 24.4765, 39.6341, 'derived',
  ('فرع مقهى «كيلة» داخل مزرعة واحة النخيل: قهوة مختصة وحلويات وأطباق خفيفة بين النخيل.',
   'The Kaila café branch inside the Palm Oasis farm: specialty coffee, desserts and light dishes among the palms.'),
  ('جلسة قهوة في مزرعة داخل المدينة، تفتح من الفجر حتى الفجر تقريبًا.', 'Coffee on a farm inside the city, open from dawn almost until the next dawn.'),
  [U('https://www.tiktok.com/@osamajamal.m/video/7488710420706905364', 'Osama Jamal (TikTok) — Kaila Madiniya: location, hours, branches', ('editorial', 'hours')),
   U('https://www.tiktok.com/@med_cafes/video/7350879423337450760', 'med_cafes (TikTok) — Kaila opens inside a farm')],
  aliases=['Kaylah', 'كيلة', 'كيله'], tags=['coffee', 'dessert', 'palms', 'farm'], sub='Farm café', pinPrecision='area',
  neighborhood=('مزرعة واحة النخيل', 'Palm Oasis farm'), socials=['https://www.tiktok.com/@kaylah_ksa'],
  hours=('٥ ص – ١ ظ، ثم ٦ م – ٤ ص (بحسب أسامة جمال)', '5am–1pm, then 6pm–4am (per Osama Jamal)'), hoursChecked=ACC,
  when=['morning', 'evening', 'night'], setting='outdoor', familyFriendly=True, verificationStatus='partially-verified', editorialBasis='visitor-reported', **base, **op)

place('doumnat-al-wadi', 'cafe', 'ضومنة الوادي', 'Dhomnah (Al-Wadi)', 24.430815, 39.653999, 'overture',
  ('مقهى «ضومنة» بفرعه في الوادي، بجلسات خارجية وقهوة مختصة.', "Dhomnah café's Al-Wadi branch, with outdoor seating and specialty coffee."),
  ('فرع هادئ بطابع خارجي، قريب من سكن الأنس.', 'A calm branch with an outdoor feel, close to UNS Residence.'),
  [OV('ضومنة'), U('https://linktr.ee/dhomnamarketing', 'Dhomnah — official link page (Ring Road and Al-Wadi branches)', ('address',))],
  aliases=['Dhomnah', 'Doumna', 'ضومنه', 'ضومنة'], tags=['coffee', 'near-uns'], sub='Specialty coffee',
  when=['morning', 'evening'], setting='both', verificationStatus='needs-verification', **base)

# ------------------------------------------------------------------ 2. Updates to existing records
UPDATES = {
    # Owner calls it "Shoaib"; the brand writes شعيب / shoaib_rest.
    'shaib-sultana': dict(name={'ar': 'شعيب (سلطانة)', 'en': 'Shoaib (Sultana)'}),
    # Etruh is the Latin spelling of عطرة; the owner's pick is the branch facing Quba Mosque (Maqsad Quba), tea over the farms.
    'etruh-cafe': dict(name={'ar': 'عطرة', 'en': 'Atrah (Etruh)'}, aliases=['Etruh', 'Atra', 'عطرة', 'اطرح', 'شاي عطرة']),
    'waten-bakery': dict(name={'ar': 'مخبز واتن', 'en': 'Waten Bakery'}),
    'uhud-viewpoint': dict(
        name={'ar': 'تجربة جبل أحد — الصعود للقمة', 'en': 'Mount Uhud summit experience'},
        summary={'ar': 'صعود منظَّم من سفح جبل أحد إلى قمته بمركبات مشتركة، وإطلالة على المدينة كلها حتى المسجد النبوي.',
                 'en': "An organised ascent from the foot of Mount Uhud to its summit in shared vehicles, with a view over the whole city to the Prophet's Mosque."},
        why={'ar': 'أوسع إطلالة على المدينة. التجربة غير زيارة جبل الرماة وساحة الشهداء في السفح.',
             'en': "The widest view over Madinah. This is a different visit from Archers' Hill and the Martyrs' square at the foot."},
        bookingUrl='https://webook.com/en/sa/mad/experience/experiences/jabal-uhud-experience-2627', reservation='recommended',
        reservationNote={'ar': 'تذاكر الصعود عبر webook أو منصة روح المدينة (خدمة مشتركة؛ الأطفال دون ٤ سنوات مجانًا).',
                         'en': 'Ascent tickets on webook or Visit Madinah (shared service; children under 4 free).'},
        duration={'ar': '١٥–٢٠ دقيقة صعودًا، ونحو ساعة في القمة', 'en': '15–20 minutes up, about an hour at the top'},
        pinPrecision='exact', category='experience', layer='discover',
        _add_sources=[
            U('https://webook.com/en/sa/mad/experience/experiences/jabal-uhud-experience-2627', 'webook — Jabal Uhud Experience (shared ascent, valid to May 2027)', ('booking', 'prices')),
            U('https://visitmadinahsa.com/sa-en/experiences/almadinah-almunawarah/tours/the-ascent-to-the-historic-peak-of-mount-uhud', 'Visit Madinah — The ascent to the historic peak of Mount Uhud', ('booking', 'prices'))]),
}

# ------------------------------------------------------------------ 3. The approved list
GROUPS = [
    ('destinations', 'وجهات تستحق الزيارة', 'Places worth the trip', 'المدينة المعاصرة: مزارع وجبال وحدائق ومشاريع أعادت الحياة لأحيائها.', 'Today\'s Madinah: farms, mountains, parks and revived quarters.', [
        'al-hayy-mughaisilah', 'maqsad-quba', 'milaf-oasis', 'al-mirbad-farm', 'jabal-ayr', 'uhud-viewpoint', 'social-farm', 'as-safiyyah-museum',
        'al-mustazil-garden', 'quba-walkway', 'al-awsiyah-reserve', 'awali-al-madinah-farms', 'al-matal-al-aziziyah', 'king-fahd-park',
        'prince-mohammed-park', 'palm-oasis', 'wadi-al-jinn']),
    ('landmarks', 'المعالم الدينية والتاريخية', 'Sacred and historic landmarks', 'خمسة معالم يأتي الزائر من أجلها.', 'Five landmarks visitors come for.', [
        'masjid-an-nabawi', 'quba-mosque', 'masjid-al-qiblatayn', 'jabal-al-rumah', 'seven-mosques']),
    ('experiences', 'تجارب مختلفة', 'Something different', 'متاحف ومعارض وجولات تعيش فيها المدينة لا تراها فقط.', 'Museums, exhibitions and tours to live the city, not just see it.', [
        'dar-al-qalam', 'dar-al-madinah-museum', 'madinah-arts-center', 'dhat-nakhl-museum', 'museum-prophets-biography',
        'hijrah-exhibition', 'tomah-madani-table', 'city-sightseeing-madinah']),
    ('shopping', 'التسوق', 'Shopping', 'تمور المدينة وهداياها وأسواقها الشعبية ومراكزها الحديثة.', 'Madinah dates and gifts, old markets and modern malls.', [
        'central-dates-market', 'suwaiqa-market', 'quba-market', 'tabbakha-market', 'al-mihrab-dates-market', 'al-rashid-mega-mall', 'al-noor-mall', 'al-urubah-boulevard']),
    ('restaurants', 'المطاعم', 'Restaurants', 'من المائدة المدينية إلى المطابخ العالمية.', 'From the Madani table to kitchens from around the world.', [
        'zaman-jaddi', 'zaman-sitti', 'tomah-mahzur', 'shaib-sultana', 'rif-abu-asid', 'dar-basma', 'mandi-bakran', 'al-rusafa-safiyyah', 'into-sushi',
        'yasmin-al-jabal', 'ulus-turkish', 'mild', 'memaz', 'else-mahzur', 'pino-mahzur', 'redston', 'swiss-butter', 'woktime', 'noodon',
        'chopper', 'mahmood-kebab', 'chef-burak']),
    ('cafes', 'المقاهي والحلى', 'Cafés and sweets', 'قهوة مختصة وفطور وحلى ومخابز.', 'Specialty coffee, breakfast, sweets and bakeries.', [
        'coffematics', 'tols-coffee', 'bloom-roastery', 'namq-cafe', 'kiffa-quba', '8oz-coffee', '44x-specialty-coffee', '36ml-coffee',
        'sense-cafe', 'jiran-cafe', 'soul-specialty-coffee', 'tyam-cafe', 'asif-cafe', 'kaboun', 'raslania', 'taqmira', 'etruh-cafe',
        'kaila-madiniya', 'doumnat-al-wadi', 'saweeg', 'ecleel-cafe', 'waten-bakery', 'najd']),
]
# The home page's "UNS picks" (owner's list, in order).
PICKS = ['al-hayy-mughaisilah', 'maqsad-quba', 'milaf-oasis', 'al-mirbad-farm', 'jabal-ayr', 'uhud-viewpoint', 'as-safiyyah-museum', 'social-farm']
# Approved names that could not be identified or pinned with a reliable source (reported to the owner, not published).
UNRESOLVED = {
    'zaman-sitti': 'Zaman Sitti — exists (TikTok @nmadiny, Jul 2025) but no address or pin found in any reachable source.',
    'yasmin-al-jabal': 'Yasmin Al-Jabal — no Madinah venue of this name found (searched Arabic/English, TikTok, Instagram, Overture, Wanderlog).',
    'al-mihrab-dates-market': 'Al-Mihrab dates market — no source found; only the Central Dates Market and the old Manakhah souq appear.',
    'sense-cafe': 'Sense Café — confirmed (Osama Jamal, Feb 2025: King Abdullah secondary ring road before King Abdulaziz roundabout) but no pin found.',
    'najd': 'Najd — ambiguous: no Madinah café or sweets shop called Najd found except a hotel café (Hilton "Cafe Najd").',
}
COUNTS = {'destinations': 17, 'landmarks': 5, 'experiences': 8, 'shopping': 8, 'restaurants': 22, 'cafes': 23}
# Approved entries whose earlier drafts were hidden only for an unconfirmed pin, now confirmed by a second source.
UNDRAFT = {'namq-cafe', 'raslania', 'quba-market'}
# Places removed from the approved dining list (kept internally, owner decision).
EXCLUDED = {'al-khayal-mutabbaq', 'zaitoon-taiba'}


def apply():
    assert {g: len(ids) for g, *_, ids in GROUPS} == COUNTS, 'group sizes differ from the approved list'
    all_ids = [i for *_, ids in GROUPS for i in ids]
    assert len(all_ids) == len(set(all_ids)) == 83
    files = {os.path.basename(f)[:-5]: f for f in __import__('glob').glob(os.path.join(PLACES, '*.json'))}
    for pid, upd in UPDATES.items():
        d = json.load(open(files[pid], encoding='utf-8'))
        extra = upd.pop('_add_sources', [])
        d.update(upd)
        d['sources'] = d['sources'] + extra
        d['lastVerified'] = ACC
        json.dump(d, open(files[pid], 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    approved = set(all_ids) - set(UNRESOLVED)
    missing = approved - set(files)
    assert not missing, f'approved ids without a record: {sorted(missing)}'
    for pid, f in files.items():
        d = json.load(open(f, encoding='utf-8'))
        if pid in approved:
            d['layer'] = 'discover'
            if pid in UNDRAFT: d['reviewStatus'] = 'published'
        elif pid in EXCLUDED:
            d['layer'] = 'internal'
        elif d.get('layer') == 'discover':
            # Not on the approved list: stays on the map and in search, out of Discover.
            d['layer'] = 'map'
        d['featured'] = pid in PICKS
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(d, fh, ensure_ascii=False, indent=2); fh.write('\n')
    out = {
        'note': 'Generated by scripts/authoring/curated.py from the owner-approved list of 2026-12-19. Edit the script, not this file.',
        'picks': PICKS,
        'groups': [{'id': g, 'title': {'ar': ta, 'en': te}, 'line': {'ar': la, 'en': le}, 'items': [i for i in ids if i not in UNRESOLVED]} for g, ta, te, la, le, ids in GROUPS],
        'unresolved': [{'id': k, 'note': v} for k, v in UNRESOLVED.items()],
    }
    with open(os.path.join(DATA, 'curated.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=2); fh.write('\n')
