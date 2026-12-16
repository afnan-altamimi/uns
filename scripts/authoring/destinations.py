"""Destinations added in the December 2026 rebuild (see docs/research/).

Coordinates come from Google-derived listings (Wanderlog place pages quote the
Google Maps pin), OpenStreetMap (via Overture base) or Overture places, and
each place says which. Where only a district or a large site is known, the
place is marked pinPrecision='area' and the text says so.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import place, SRC

ACC2 = '2026-12-16'
def U(url, title, sup=('editorial',)):
    return {'title': title, 'url': url, 'supports': list(sup), 'accessed': ACC2}
def WL(pid, title, sup=('coordinates', 'hours', 'visitor-reviews')):
    return U(f'https://wanderlog.com/place/details/{pid}', f'Wanderlog — {title} (Google Maps listing data)', sup)
import datetime as _dt, re as _re
def T(url, paid=False):
    """A TikTok post, linked and credited. The upload date is decoded from the video id (id >> 32 = Unix seconds)."""
    m = _re.match(r'https://www\.tiktok\.com/@([^/]+)/video/(\d+)$', url)
    assert m, url
    date = _dt.datetime.fromtimestamp(int(m.group(2)) >> 32, _dt.timezone.utc).date().isoformat()
    return {'url': url, 'platform': 'tiktok', 'creator': m.group(1), 'date': date, 'paid': paid}
VM_SEASON = U('https://www.al-madina.com/article/1011552', 'Al-Madina — Madinah Winter 2026–27 launched with 109 events (1 Nov 2026)', ('season',))
VM = lambda path, title: U(f'https://visitmadinahsa.com/{path}', f'Visit Madinah (MDA season site) — {title}', ('editorial', 'season'))
OSMB = U('https://docs.overturemaps.org/guides/base/', 'Overture Maps — base land use from OpenStreetMap (release 2026-11-18)', ('coordinates', 'name'))

place('al-mirbad-farm', 'experience', 'مزرعة المربد', 'Al-Mirbad Farm', 24.442561, 39.627963, 'google-maps-link',
  ('مزرعة في حي العهن، نفس حي سكن الأنس، تجمع في مكان واحد مقاهي ومطاعم وفطورًا مدينيًا ومحمية طيور وألعاب أطفال وجسرًا معلقًا.',
   'A farm in Al-Ihn, the same district as UNS, with cafés, restaurants, a Madani breakfast house, a bird sanctuary, a kids\' area and a suspension bridge in one place.'),
  ('أقرب وجهة من نوعها للأنس، ومن أكثر الأماكن التي يكررها صناع المحتوى المحليون عند الحديث عن طلعات المدينة المسائية. تصلح لأول أمسية: تمشي، تأكل، والأطفال يلعبون.',
   'The closest destination of its kind to UNS, and one local creators keep coming back to for evenings out. A natural first evening: walk, eat, and let the children play.'),
  [U('https://www.bayut.sa/blog/%D8%A7%D9%83%D8%AA%D8%B4%D9%81-%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9/%D9%85%D8%B2%D8%B1%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B1%D8%A8%D8%AF/', 'Bayut blog — مزرعة المربد (15 Oct 2024, updated 12 Nov 2024)', ('district', 'hours', 'inside')),
   WL(7455578, 'ROW café, Al-Hijrah Rd, Qurban', ('coordinates', 'hours', 'visitor-reviews')),
   U('https://visitsaudi.com/en/madinah/attractions/al-marbad-farm', 'Visit Saudi — Al Marbad Farm', ('editorial',)),
   VM_SEASON],
  aliases=['Al Marbad', 'Almerbad', 'Merbad', 'المربد', 'مزرعة المربد', 'Row Mirbad'],
  tags=['farm', 'near-uns', 'family', 'breakfast', 'coffee', 'winter'],
  neighborhood=('العهن', 'Al-Ihn'),
  inside=[{'ar': 'محمية طيور يمكن مشاهدتها وإطعامها', 'en': 'A bird sanctuary where you can watch and feed the birds'},
          {'ar': 'مقهى «رو» ومقهى «تايغا»', 'en': 'Row and Taiga cafés'},
          {'ar': 'مطعم «ريف أبو أسيد» بجلسات عادية وخيام عربية', 'en': 'Reef Abu Usaid restaurant, with regular and Arabic-tent seating'},
          {'ar': 'منطقة ألعاب للأطفال وجسر معلّق بإطلالة', 'en': 'A children\'s play area and a suspension bridge with a view'},
          {'ar': 'محلات صغيرة، ومرافق ودورات مياه وعيادة', 'en': 'Small shops, restrooms and a first-aid clinic'}],
  hours=('يوميًا من ٤ عصرًا حتى ١١ مساءً بحسب Bayut (أكتوبر ٢٠٢٤)؛ تأكد قبل الذهاب.', 'Daily 4–11 pm according to Bayut (October 2024); check before you go.'),
  bestTime=('المساء في الشتاء.', 'Winter evenings.'),
  duration=('ساعتان تقريبًا', 'About two hours'),
  visitorAccess=('المداخل من طريق الهجرة وطريق علي بن أبي طالب وشارع قربان، قرب بئر غرس ومسجد قباء. الدخول للمكان نفسه لم نجد له رسومًا؛ الأنشطة والجلسات في المطاعم مدفوعة. العلامة على الخريطة عند مقهى «رو» داخل المزرعة.',
                 'Entrances from Al-Hijrah Road, Ali bin Abi Talib Road and Qurban Street, near Ghars Well and Quba Mosque. We found no entry fee for the site itself; activities and restaurant seating are paid. The map pin is at Row café inside the farm.'),
  social=[T('https://www.tiktok.com/@jed_map/video/7448967800783113490'), T('https://www.tiktok.com/@soonmadinah/video/7580392284446051592'), T('https://www.tiktok.com/@travellerwalaa/video/7455639124645612818')],
  pinPrecision='area', when=['evening', 'night'], setting='outdoor', familyFriendly=True,
  audience=['families', 'couples', 'groups', 'children'], operationalStatus='operating', lastVerified=ACC2,
  verificationStatus='partially-verified', editorialBasis='visitor-reported')

place('al-hayy-mughaisilah', 'culture', 'مشروع «الحي» في المغيسلة', 'Al-Hayy, Al-Mughaisilah heritage quarter', 24.454471, 39.605062, 'overture',
  ('حيّ المغيسلة التاريخي جنوب غرب المسجد النبوي، أُعيد إحياؤه ببيوت مدينية قديمة تحولت إلى مطاعم فطور ومقاهٍ وسوق جمعة وجولات ثقافية.',
   'The historic Al-Mughaisilah district south-west of the Prophet\'s Mosque, revived with old Madani houses turned into breakfast places, cafés, a Friday market and cultural walks.'),
  ('أكثر وجهة تكررت في محتوى المدينة خلال الدراسة، وأقرب شيء لتجربة «المدينة كما عاشها أهلها». الدخول بلا تذاكر، ويحتضن برنامج الشتاء سوق الجمعة والجولات الثقافية حتى نهاية مارس.',
   'The destination that came up most often in Madinah content during our study, and the closest thing to Madinah as its people lived it. Entry needs no ticket, and the winter programme brings a Friday market and cultural walks until the end of March.'),
  [U('https://visitsaudi.com/en/madinah/attractions/alhayy', 'Visit Saudi — Al Hayy District', ('tickets', 'inside')),
   VM('sa-en/destinations/Al-Hayy-project', 'Al-Hayy project'),
   U('https://www.okaz.com.sa/news/local/2200679', 'Okaz — المغيسلة (16 Jun 2025)', ('location', 'history')),
   U('https://details.sa/ar/archives/16226', 'details.sa — Madinah Winter weekend: Friday Market, Al-Hayy Street (30 Nov 2026)', ('season',)),
   SRC['ov']()],
  aliases=['Al Hayy', 'Alhayy', 'Mughaisilah', 'Mughaisila', 'المغيسلة', 'الحي', 'شارع الحي', 'Friday Market', 'سوق الجمعة', 'Taqmira', 'تقميرة', 'Shuaib', 'شعيب'],
  tags=['heritage', 'breakfast', 'madani-food', 'market', 'winter', 'friday'],
  neighborhood=('المغيسلة', 'Al-Mughaisilah'),
  inside=[{'ar': 'فطور «شعيب»', 'en': 'Shuaib, a breakfast place'},
          {'ar': '«تقميرة»: مخبز ومطعم في بيت مُرمَّم عمره نحو ٨٠ عامًا', 'en': 'Taqmira, a bakery and restaurant in a restored house about 80 years old'},
          {'ar': '«بيت سعف» للمطبخ السعودي و«إنتو سوشي» في بيت مديني تقليدي', 'en': 'Bayt Sa\'af (Saudi cuisine) and Into Sushi in a traditional Madani house'},
          {'ar': 'مقهى «رو الحي»', 'en': 'Rou Al Hayy café'},
          {'ar': 'سوق الجمعة: أكل شعبي ومنتجات محلية وحرف (كل جمعة حتى نهاية مارس ٢٠٢٧)', 'en': 'Friday Market: street food, local products and crafts (every Friday until the end of March 2027)'},
          {'ar': 'ثلاث جولات ثقافية يومية في «شارع الحي» حتى نهاية مارس', 'en': 'Three daily cultural walks on Al-Hayy Street until the end of March'}],
  bestTime=('صباح الجمعة في موسم الشتاء، أو للفطور في أي صباح.', 'Friday morning in the winter season, or any morning for breakfast.'),
  duration=('ساعتان إلى ثلاث', '2–3 hours'),
  visitorAccess=('لا يحتاج الدخول إلى تذاكر. العلامة على الخريطة تشير إلى منطقة المشروع داخل حي المغيسلة، وليست مدخلًا محددًا.',
                 'No ticket is needed. The map pin marks the project area inside Al-Mughaisilah, not a specific entrance.'),
  social=[T('https://www.tiktok.com/@med.loc/video/7445265249516653832'), T('https://www.tiktok.com/@soonmadinah/video/7576000306509597960'), T('https://www.tiktok.com/@travellerwalaa/video/7455639124645612818')],
  pinPrecision='area', when=['morning', 'evening'], setting='both', familyFriendly=True, reservation='not-needed',
  audience=['families', 'couples', 'pilgrims', 'groups'], operationalStatus='operating', lastVerified=ACC2,
  verificationStatus='partially-verified', editorialBasis='editorial')

place('maqsad-quba', 'experience', 'مقصد قباء', 'Maqsad Quba', 24.43729, 39.61636, 'osm',
  ('ساحة بجوار مسجد قباء فيها مقاهٍ ومطاعم ومحلات بطابع تراثي، وتستضيف فعاليات الشتاء.',
   'A square next to Quba Mosque with cafés, restaurants and shops in a heritage style, and a home for winter events.'),
  ('يكمل زيارة قباء: تصلي، ثم شاي أو قهوة بإطلالة على المسجد، ثم تمشي على ممشى قباء. ذكره عدد من صناع المحتوى المحليين، وهو من وجهات برنامج «شتاء المدينة».',
   'It completes a visit to Quba: pray, then tea or coffee overlooking the mosque, then walk the Quba Walkway. Several local creators recommend it, and it is part of the Madinah Winter programme.'),
  [OSMB,
   VM('sa-en/destinations/Maqsad-Quba', 'Maqsad Quba'),
   VM_SEASON],
  aliases=['Maqsid Quba', 'Maqsad Qubaa', 'مقصد', 'ساحة قباء'],
  tags=['quba', 'coffee', 'tea', 'winter', 'family'],
  neighborhood=('قباء', 'Quba'),
  inside=[{'ar': 'مقاهٍ ومحلات شاي ومطاعم تطل على مسجد قباء (ذُكر منها «عطرة» للشاي و«بيتزا بينو» في يناير ٢٠٢٥)', 'en': 'Cafés, tea shops and restaurants overlooking Quba Mosque (Atra tea and Pizza Bino were named in January 2025)'},
          {'ar': 'نسخة شتوية بفعاليات موسمية', 'en': 'A winter edition with seasonal events'}],
  bestTime=('بعد العصر أو بعد المغرب.', 'After Asr or after Maghrib.'),
  duration=('ساعة إلى ساعتين', '1–2 hours'),
  social=[T('https://www.tiktok.com/@travellerwalaa/video/7455639124645612818'), T('https://www.tiktok.com/@med.loc/video/7433098326683225352'), T('https://www.tiktok.com/@soonmadinah/video/7431692931985198343')],
  when=['afternoon', 'evening'], setting='outdoor', familyFriendly=True, audience=['families', 'couples', 'pilgrims'],
  operationalStatus='operating', lastVerified=ACC2, verificationStatus='partially-verified')

place('jabal-ayr', 'experience', 'جبل عير', 'Jabal Ayr', 24.389214, 39.574352, 'google-maps-link',
  ('جبل جنوب المدينة يُطل على المدينة كلها، وفي قمته مقهى، وتُقام عليه في الشتاء رحلات للشروق وليالي اكتمال القمر.',
   'A mountain south of the city with a view over all of Madinah, a café at the top, and winter sunrise trips and full-moon nights.'),
  ('أقوى تجربة إطلالة في المدينة، وجديدة نسبيًا على الزوار. وفي الحديث أن حرم المدينة ما بين عير إلى ثور، فالجبل حدّ الحرم من الجنوب.',
   'The strongest view experience in Madinah, and fairly new to visitors. In the hadith, the sanctuary of Madinah runs from Ayr to Thawr, so the mountain marks its southern edge.'),
  [WL(5568933, 'Jabal Ayr', ('coordinates', 'access', 'visitor-reviews')),
   U('https://details.sa/ar/archives/16226', 'details.sa — Madinah Winter weekend: Jabal Ayr trip (30 Nov 2026)', ('season',)),
   VM('sa-en/destinations/Mount-Ayr', 'Mount Ayr'),
   U('https://en.wikipedia.org/wiki/Mount_Ayr', 'Wikipedia — Mount Ayr', ('history',))],
  aliases=['Mount Ayr', 'Jabal Eer', 'Jabal Air', 'عير', 'جبل عير', 'Raslania Ayr', 'رسلانية عير'],
  tags=['view', 'sunrise', 'nature', 'winter', 'mountain'],
  inside=[{'ar': 'مقهى في القمة (فرع «رسلانية»، افتُتح مطلع ٢٠٢٥)', 'en': 'A summit café (a Raslania branch, opened early 2025)'},
          {'ar': 'في برنامج الشتاء: «شروق على الجبل» أيام السبت، وليلة اكتمال القمر، ومخيم شتوي، ورحلات للنساء', 'en': 'In the winter programme: Saturday sunrise on the mountain, full-moon nights, a winter camp and women\'s trips'}],
  bestTime=('الشروق أو قبيل المغرب في الشتاء.', 'Sunrise, or just before Maghrib, in winter.'),
  duration=('ساعتان إلى ثلاث مع الطريق', '2–3 hours including the drive'),
  visitorAccess=('الطريق إلى القمة غير مسفلت وشديد الانحدار؛ يذكر الزوار أنه يحتاج سيارة دفع رباعي وغيارًا منخفضًا في النزول، أو الصعود مشيًا. بعض الرحلات الموسمية تحتاج تسجيلًا مسبقًا لدى المنظم.',
                 'The road to the top is unpaved and steep; visitors say it needs a 4×4 and a low gear on the way down, or you can hike up. Some seasonal trips need registration with the organiser.'),
  social=[T('https://www.tiktok.com/@soonmadinah/video/7462069152660917512'), T('https://www.tiktok.com/@alarabiya.ksa/video/7464641140248055045'), T('https://www.tiktok.com/@wheretogosaudi/video/7614861912563633428')],
  when=['morning', 'evening'], setting='outdoor', audience=['couples', 'groups', 'solo'], operationalStatus='operating',
  lastVerified=ACC2, verificationStatus='partially-verified')

place('social-farm', 'experience', 'سوشيال فارم', 'Social Farm', 24.415097, 39.613049, 'google-maps-link',
  ('وجهة مسائية بجوار حديقة الملك فهد، فيها جلسات خارجية في منطقة جبلية ومطاعم ومقاهٍ في مكان واحد.',
   'An evening destination beside King Fahd Park, with outdoor seating on a rocky hillside and restaurants and cafés in one place.'),
  ('الخيار الأقرب من الأنس لعشاء في الهواء الطلق بأجواء مختلفة. يمدحه الزوار على الأجواء، ويلاحظ كثير منهم أن الأسعار مرتفعة.',
   'The nearest option to UNS for an open-air dinner with a different atmosphere. Visitors praise the setting, and many note that prices are high.'),
  [WL(13489159, 'Social Farm', ('coordinates', 'hours', 'visitor-reviews')),
   VM('sa-en/destinations/Social-Farm', 'Social Farm (entry and seating fees)'),
   VM_SEASON],
  aliases=['Social Farm', 'سوشل فارم', 'سوشيال'],
  tags=['dinner', 'outdoor', 'winter', 'near-uns'],
  inside=[{'ar': 'منطقة جلوس على الجبل ومنطقة VIP بشاشات', 'en': 'A hillside seating area and a VIP area with screens'},
          {'ar': 'عدة مطاعم ومقاهٍ، ومصلى ودورات مياه', 'en': 'Several restaurants and cafés, a prayer room and restrooms'}],
  hours=('مساءً حتى ساعات متأخرة من الليل بحسب قائمة Google (ديسمبر ٢٠٢٦).', 'Evening until late at night according to its Google listing (December 2026).'),
  reservation='recommended',
  reservationNote=('ذكر صناع المحتوى الحجز عبر تطبيق MyTable، وتذكر صفحة الموسم رسوم حجز مقعد ١٠ ريالات للشخص و٢٠ لمنطقة VIP.',
                   'Creators mention booking through the MyTable app, and the season page lists a seat booking fee of 10 SAR per person (20 SAR in the VIP area).'),
  bestTime=('بعد المغرب في الشتاء.', 'After Maghrib in winter.'),
  social=[T('https://www.tiktok.com/@med.loc/video/7349935849301150983'), T('https://www.tiktok.com/@a.med_m/video/7349933026450672898'), T('https://www.tiktok.com/@soonmadinah/video/7456101466055478535')],
  when=['evening', 'night'], setting='outdoor', familyFriendly=True, audience=['families', 'couples', 'groups'],
  operationalStatus='operating', hoursChecked=ACC2, lastVerified=ACC2, verificationStatus='verified')

place('uhud-viewpoint', 'experience', 'إطلالة جبل أحد', 'Mount Uhud viewpoint', 24.52374, 39.61817, 'google-maps-link',
  ('نقطة إطلالة على جبل أحد تُرى منها المدينة كاملة، يصلها الزوار بصعود قصير على طريق خدمة أو برحلة سيارة مدفوعة.',
   'A viewpoint on Mount Uhud overlooking the whole city, reached by a short climb on a service road or a paid ride up.'),
  ('يحوّل زيارة أحد من وقفة تاريخية إلى تجربة: ترى ساحة الغزوة وجبل الرماة من فوق. يذكر الزوار أن الصعود مشيًا يأخذ ١٥ إلى ٢٠ دقيقة.',
   'It turns a visit to Uhud from a historical stop into an experience: you see the battlefield and Archers\' Hill from above. Visitors say the walk up takes 15 to 20 minutes.'),
  [WL(12961174, 'Jabal Uhud Viewpoint', ('coordinates', 'access', 'visitor-reviews')),
   U('https://txsaudi.com/', 'TX Saudi — Mount Uhud summit ride (listed by the MDA season site)', ('booking',))],
  aliases=['Uhud viewpoint', 'Uhud summit', 'Uhud hike', 'قمة أحد', 'هايكنق أحد', 'Hiking Uhud'],
  tags=['view', 'hike', 'sunrise', 'uhud', 'history'],
  bestTime=('الشروق، أو قبيل المغرب.', 'Sunrise, or just before Maghrib.'),
  duration=('ساعة إلى ساعتين', '1–2 hours'),
  visitorAccess=('الطريق ضيق ومنحدر. يذكر بعض الزوار أنهم دفعوا بين ٣٥ و٥٠ ريالًا لرحلة الصعود بالسيارة؛ تحقق من السعر عند الحجز.',
                 'The track is narrow and steep. Some visitors say they paid 35–50 SAR for the ride up; confirm the price when you book.'),
  social=[T('https://www.tiktok.com/@ask_almadina/video/7599704508632960263')],
  when=['morning', 'evening'], setting='outdoor', audience=['groups', 'solo', 'couples'], operationalStatus='operating',
  lastVerified=ACC2, verificationStatus='partially-verified', editorialBasis='visitor-reported')

place('museum-prophets-biography', 'museum', 'المعرض الدولي ومتحف السيرة النبوية والحضارة الإسلامية', 'International Fair & Museum of the Prophet\'s Biography', 24.465806, 39.609354, 'google-maps-link',
  ('متحف قرب المسجد النبوي يعرض السيرة النبوية بعروض تفاعلية وشاشات.', 'A museum near the Prophet\'s Mosque presenting the Prophet\'s life through interactive displays.'),
  ('خيار جيد بين صلاتين لمن يريد فهم السيرة بطريقة بصرية. يمدح الزوار العرض التفاعلي ونظافة المكان، ويرى بعضهم أن الجولة سريعة.',
   'A good choice between two prayers if you want to see the Prophet\'s biography told visually. Visitors praise the interactive displays and the upkeep; some find the tour rushed.'),
  [WL(3811198, 'The International Fair and Museum of the Prophet\'s Biography and Islamic Civilization')],
  aliases=['Seerah Museum', 'Prophet biography museum', 'متحف السيرة', 'معرض السيرة'],
  tags=['haram', 'museum', 'seerah'],
  duration=('ساعة تقريبًا', 'About an hour'),
  visitorAccess=('لم نتحقق من المواعيد والرسوم الحالية؛ تأكد قبل الزيارة.', 'We have not confirmed current hours or fees; check before visiting.'),
  when=['morning', 'afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['pilgrims', 'families'],
  operationalStatus='operating', lastVerified=ACC2, verificationStatus='partially-verified')

place('ghars-well', 'historical', 'بئر غرس', 'Ghars Well', 24.445186, 39.627217, 'google-maps-link',
  ('بئر تاريخية في حي قربان، شرب منها النبي ﷺ وتوضأ، وأوصى أن يُغسَّل من مائها.', 'A historic well in Qurban; the Prophet ﷺ drank from it, made ablution there, and asked to be washed with its water.'),
  ('محطة قصيرة وهادئة على بعد دقائق من الأنس ومن مزرعة المربد، ومن أكثر الآبار التاريخية زيارة في المدينة.',
   'A short, quiet stop minutes from UNS and Al-Mirbad Farm, and one of the most visited historic wells in Madinah.'),
  [WL(2188917, 'Ghars well', ('coordinates', 'visitor-reviews'))],
  aliases=['Bir Ghars', 'Gharas well', 'بير غرس'],
  tags=['history', 'well', 'near-uns', 'free'],
  neighborhood=('قربان', 'Qurban'),
  duration=('١٥–٣٠ دقيقة', '15–30 minutes'),
  visitorAccess=('الدخول مجاني بحسب قوائم الزوار، والمواعيد المنشورة متضاربة؛ تأكد قبل الذهاب.', 'Entry is free according to visitor listings; published hours conflict, so check before you go.'),
  priceRange='free', when=['morning', 'afternoon'], setting='outdoor', familyFriendly=True, audience=['pilgrims', 'families'],
  operationalStatus='operating', lastVerified=ACC2, verificationStatus='partially-verified')

place('reef-al-bustan', 'park', 'ريف البستان', 'Reef Al-Bustan', 24.496429, 39.602988, 'google-maps-link',
  ('حديقة نخيل شمال المدينة فيها نوافير وممرات ومحمية طيور وجلسات خاصة ومحلات تمور ومقاهٍ وألعاب أطفال.',
   'A palm garden in the north of the city with fountains, paths, a bird sanctuary, private seating, date shops, cafés and a play area.'),
  ('نزهة مسائية عائلية بين النخيل قرب أحد، ويذكر الزوار أن التمور فيها جيدة. الأفضل في المساء لأن الحر نهارًا شديد.',
   'A family evening among the palms near Uhud, and visitors say the dates sold there are good. Go in the evening; daytime heat is strong.'),
  [WL(8412751, 'Reef Al Bustan Garden', ('coordinates', 'hours', 'visitor-reviews'))],
  aliases=['Reef Al Bustan', 'Rif Al Bustan', 'ريف البستان'],
  tags=['palms', 'family', 'dates', 'evening'],
  hours=('من العصر حتى بعد منتصف الليل بحسب قائمة Google (ديسمبر ٢٠٢٦).', 'From the afternoon until after midnight according to its Google listing (December 2026).'),
  bestTime=('المساء.', 'Evening.'),
  duration=('ساعة إلى ساعتين', '1–2 hours'),
  social=[T('https://www.tiktok.com/@soonmadinah/video/7580392284446051592'), T('https://www.tiktok.com/@manaratalmusafir/video/7520354268600126728', paid=True)],
  when=['evening', 'night'], setting='outdoor', familyFriendly=True, audience=['families', 'children'], operationalStatus='operating',
  hoursChecked=ACC2, lastVerified=ACC2, verificationStatus='verified', editorialBasis='visitor-reported')

place('hijrah-walkway', 'trail', 'ممشى الهجرة', 'Al-Hijrah Walkway', 24.42484, 39.59143, 'osm',
  ('ممشى على طريق الهجرة غرب حديقة الملك فهد، حوله محلات حلويات ومقاهٍ صغيرة.', 'A walkway along Al-Hijrah Road west of King Fahd Park, lined with dessert shops and small cafés.'),
  ('مكان للمشي المسائي القريب من الأنس، تفتح حوله محلات جديدة يتابعها أهل المدينة.', 'An evening walk not far from UNS, with new shops opening along it that locals follow.'),
  [OSMB],
  aliases=['Hijra walkway', 'ممشى الهجره'],
  tags=['walk', 'evening', 'dessert'],
  social=[T('https://www.tiktok.com/@soonmadinah/video/7429770600933100808')],
  pinPrecision='area', when=['evening'], setting='outdoor', familyFriendly=True, priceRange='free',
  lastVerified=ACC2, verificationStatus='partially-verified')

place('44x-specialty-coffee', 'cafe', 'فورتي فور إكس للقهوة المختصة', '44X Specialty Coffee', 24.486349, 39.647621, 'google-maps-link',
  ('مقهى قهوة مختصة على طريق الملك عبدالله الفرعي، معروف بفطوره وحلوياته وجلساته الداخلية والخارجية.',
   'A specialty coffee shop on King Abdullah Branch Road, known for its breakfast, sweets and indoor and outdoor seating.'),
  ('من أكثر مقاهي المدينة المختصة تقييمًا وتكرارًا عند صناع المحتوى. يذكر الزوار الفرنش توست بالكراميل وحلى «جوي».',
   'One of Madinah\'s most-reviewed specialty cafés and a creator favourite. Visitors single out the caramel French toast and the "Joy" dessert.'),
  [WL(3410644, '44X Specialty Coffee', ('coordinates', 'visitor-reviews'))],
  aliases=['Forty Four X', 'فورتي فور', '44 X', 'فورتي فور اكس'],
  tags=['specialty-coffee', 'breakfast', 'dessert'],
  neighborhood=('العريض', 'Al-Aridh'),
  social=[T('https://www.tiktok.com/@s82w1/video/7486920582689246481')],
  when=['morning', 'afternoon', 'evening'], setting='both', audience=['couples', 'solo', 'remote-workers'],
  operationalStatus='operating', lastVerified=ACC2, verificationStatus='partially-verified', editorialBasis='visitor-reported')

place('kiffa-ring-road', 'cafe', 'مقهى ومحمصة كِفّة (الدائري)', 'Kiffa Roasters (Ring Road)', 24.482872, 39.652582, 'google-maps-link',
  ('محمصة ومقهى قهوة مختصة بتصميم صناعي حديث على طريق الملك عبدالله الفرعي.', 'A specialty roastery and café with an industrial-modern interior on King Abdullah Branch Road.'),
  ('اسم يتكرر عند محبي القهوة في المدينة؛ يمدح الزوار السبانش لاتيه والفلات وايت، ويذكرون أن الصباح (نحو العاشرة) أهدأ وقت.',
   'A name coffee lovers in Madinah keep repeating; visitors praise the Spanish latte and flat white and say mid-morning (around 10) is the calmest time.'),
  [WL(7455579, 'Kiffa Roasters — Ring Road', ('coordinates', 'visitor-reviews'))],
  aliases=['Kiffa', 'Kaffa', 'كفة', 'كفه', 'كِفّة'],
  tags=['specialty-coffee', 'work-friendly'],
  neighborhood=('شظاة', 'Shadhah'),
  social=[],
  when=['morning', 'afternoon', 'evening'], setting='indoor', audience=['solo', 'remote-workers', 'couples'],
  operationalStatus='operating', lastVerified=ACC2, verificationStatus='partially-verified', editorialBasis='visitor-reported')
