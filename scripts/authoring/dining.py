"""Restaurants, cafés, bakeries and sweets: the December 2026 dining study.

Method and the full long list (studied, kept, rejected and why) are in
docs/research/dining-2026-12.md. In short: candidates came from local
signals (Madinah creators on TikTok, Foursquare local lists, List Magazine,
Arabic local round-ups); each published place was then checked against its
Google Maps listing as quoted by Wanderlog (pin, rating volume, recent
reviews, what reviewers praise and complain about).

Rules kept here:
- Coordinates are the Google Maps pin quoted on the Wanderlog page.
- `order` lists what reviewers and local creators repeatedly single out.
- Ratings stay in the research notes; the guide does not publish them.
- No prices: no source gave a reliable average per person.
- Hours only where the listing gives a clear daily pattern, labelled with
  their source and date.
- Never say UNS visited or tested a place.
"""
import sys, os, re, datetime as dt
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import place

ACC3 = '2026-12-19'

def U(url, title, sup=('editorial',)):
    return {'title': title, 'url': url, 'supports': list(sup), 'accessed': ACC3}

def WL(pid, title, sup=('coordinates', 'hours', 'visitor-reviews')):
    return U(f'https://wanderlog.com/place/details/{pid}', f'Wanderlog — {title} (Google Maps listing data)', sup)

def T(url, paid=False):
    """A TikTok post, linked and credited. Upload date decoded from the video id."""
    m = re.match(r'https://www\.tiktok\.com/@([^/]+)/video/(\d+)$', url)
    assert m, url
    date = dt.datetime.fromtimestamp(int(m.group(2)) >> 32, dt.timezone.utc).date().isoformat()
    return {'url': url, 'platform': 'tiktok', 'creator': m.group(1), 'date': date, 'paid': paid}

def GM(q):
    """Google Maps search for the venue by name and district (opens its listing, photos and reviews)."""
    return 'https://www.google.com/maps/search/?api=1&query=' + quote(q)

def O(*pairs):
    """What to order: [(ar, en), ...]."""
    return [{'ar': a, 'en': e} for a, e in pairs]

def H(ar, en):
    return (f'{ar} (بحسب Google Maps، ديسمبر ٢٠٢٦)', f'{en} (per Google Maps, December 2026)')


common = dict(lastVerified=ACC3, operationalStatus='operating', verificationStatus='partially-verified', editorialBasis='visitor-reported', layer='discover')

# ------------------------------------------------------------------ Madani and Saudi
place('shaib-sultana', 'restaurant', 'مطعم شعيب (سلطانة)', 'Shaib (Sultana)', 24.489968, 39.581385, 'google-maps-link',
  ('فطور مديني شعبي: مطبق ومعصوب وفول وخبز سمسم حار، بجلسات داخلية وخارجية تتسع للمجموعات.',
   'A popular Madani breakfast house: mutabbaq, maasoub, fuul and hot sesame bread, with indoor and outdoor seating for groups.'),
  ('اسم يتكرر كلما سأل أحد عن الفطور الشعبي في المدينة، بآلاف المراجعات وأغلبها راضٍ. له فروع أخرى منها داخل «الحي» بالمغيسلة، وهذا الفرع الأكبر في سلطانة.',
   'The name locals give first when asked where to have a traditional breakfast, with thousands of mostly happy reviews. It also has branches, including one inside Al-Hayy in Mughaisilah; this is the large Sultana branch.'),
  [WL(12228230, 'Shaib, Sultana'), U('https://www.tiktok.com/@osamajamal.m/video/7526941660123532562', 'Osama Jamal (Madinah creator, TikTok) — Shaib: seating, hours, branches', ('editorial', 'hours'))],
  aliases=['Shoaib', 'Shuaib', 'شعيب', 'فطور مديني', 'معصوب', 'مطبق'], tags=['breakfast', 'madani-food', 'family'], sub='Madani breakfast',
  neighborhood=('سلطانة', 'Sultana'), googleMapsUrl=GM('مطعم شعيب سلطانة المدينة المنورة'), socials=['https://www.instagram.com/shoaib_rest/', 'https://www.tiktok.com/@shoaib_rest'],
  order=O(('المطبق المالح والحلو', 'Savoury and sweet mutabbaq'), ('المعصوب', 'Maasoub'), ('الفول مع خبز السمسم الحار', 'Fuul with hot sesame bread')),
  special=('جلسات داخلية مكيّفة وأخرى خارجية، وطاولات كبيرة للعائلات والمجموعات.', 'Air-conditioned indoor seating, an outdoor area and large tables for families and groups.'),
  bestTime=('بعد الفجر إلى الضحى؛ يزدحم صباح الجمعة والسبت.', 'From after Fajr until mid-morning; busiest on Friday and Saturday mornings.'),
  hours=H('٥:٥٠ ص–١٢ ظ، ثم ٦:١٠ م–١٢ ل', '5:50am–noon, then 6:10pm–midnight'), hoursChecked=ACC3,
  when=['morning', 'evening'], setting='both', familyFriendly=True, audience=['families', 'groups'],
  social=[T('https://www.tiktok.com/@osamajamal.m/video/7526941660123532562')], **common)

place('al-khayal-mutabbaq', 'restaurant', 'فطير خيال (طريق الهجرة)', 'Al Khayal Mutabbaq & Pastries (Hijrah Rd)', 24.420121, 39.562721, 'google-maps-link',
  ('محل فطائر ومطبق على طريق الهجرة، يقصده أهل المدينة لفطور شعبي سريع أو عشاء خفيف.',
   'A mutabbaq and pastry house on Hijrah Road that locals head to for a quick traditional breakfast or a light supper.'),
  ('المطبق هنا هو النجم، ويذكره الرواد بالاسم. يفتح فترتين: الفجر حتى الظهر، والمغرب حتى منتصف الليل.',
   'The mutabbaq is the star and reviewers name it again and again. It opens twice a day: dawn to noon, and sunset to midnight.'),
  [WL(12137032, 'Al Khayal Mutabbaq, Hijrah Rd'), U('https://www.tiktok.com/@osamafilm/video/7605143005892283656', 'osamafilm (TikTok) — Al Khayal mutabbaq', ('editorial',))],
  aliases=['Khayal', 'خيال', 'فطير', 'مطبق', 'mutabbaq'], tags=['breakfast', 'madani-food', 'budget'], sub='Mutabbaq and pastries',
  neighborhood=('أبو بريقاء', 'Abu Burayqa'), googleMapsUrl=GM('فطير خيال فرع الهجرة المدينة المنورة'),
  order=O(('المطبق باللحم أو بالجبن', 'Meat or cheese mutabbaq'), ('الفطائر المشكّلة', 'Mixed fatayer')),
  special=('محل شعبي بسيط؛ الأكل هنا أهم من الجلسة، وكثيرون يأخذونه سفريًا.', 'A simple, popular place: the food matters more than the seating, and many take it away.'),
  bestTime=('الصباح الباكر، أو بعد المغرب.', 'Early morning, or after Maghrib.'),
  hours=H('٥:٣٠ ص–١٢ ظ و٥ م–١٢ ل (الجمعة صباحًا حتى ١١)', '5:30am–noon and 5pm–midnight (Friday morning until 11am)'), hoursChecked=ACC3,
  when=['morning', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups', 'solo'],
  social=[T('https://www.tiktok.com/@osamafilm/video/7605143005892283656')], **common)

place('tomah-mahzur', 'restaurant', 'طُعمة', "To'mah", 24.440297, 39.662988, 'google-maps-link',
  ('مطعم يقدّم أكل أهل المدينة البيتي: رز حجازي، كابلي، ومنتو، في ديكور يستعيد بيوت المدينة القديمة.',
   'A restaurant serving the home cooking of Madinah families, Hijazi rice, kabli and mantu, in a setting that recalls the city\'s old houses.'),
  ('من الأماكن القليلة التي تقدّم أطباق المدينة البيتية خارج البيوت، وعلى بعد نحو ٢٫٥ كم من سكن الأنس. يمدح الرواد اللحم الكابلي ورز الحمص.',
   'One of the few places serving Madinah home dishes outside a family kitchen, about 2.5 km from UNS. Reviewers praise the kabli lamb and the chickpea rice.'),
  [WL(16035323, "To'mah, King Abdullah Branch Rd"), U('https://www.tiktok.com/@tomah_sa/video/7607940781910822162', "To'mah (official TikTok)", ('official',))],
  aliases=['Tomah', 'Tuamah', 'طعمه', 'طعمة', 'أكل مديني', 'كابلي'], tags=['madani-food', 'near-uns', 'family', 'lunch'], sub='Madani home cooking',
  neighborhood=('مهزور', 'Mahzur'), googleMapsUrl=GM('طعمة مطعم مهزور المدينة المنورة'), socials=['https://linktr.ee/Tomah.sa', 'https://www.tiktok.com/@tomah_sa'],
  order=O(('اللحم الكابلي', 'Kabli lamb'), ('المنتو المحشي بالقرع واللحم', 'Mantu stuffed with pumpkin and meat'), ('رز الحمص باللحم', 'Chickpea rice with beef')),
  special=('ديكور مديني قديم وتفاصيل من «الزمن الجميل»، وجلسات عائلية.', 'Old-Madinah décor with vintage details, and family seating.'),
  bestTime=('الغداء، أو عشاء مبكر مع العائلة.', 'Lunch, or an early family dinner.'),
  when=['morning', 'afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups', 'couples'],
  social=[T('https://www.tiktok.com/@tomah_sa/video/7607940781910822162'), T('https://www.tiktok.com/@madinahfoodies/video/7444563850122251537')], **common)

# ------------------------------------------------------------------ Near UNS, dinner
place('memaz', 'restaurant', 'ميماز', 'Memaz', 24.431128, 39.652949, 'google-maps-link',
  ('مطعم راقٍ على بعد كيلومتر من سكن الأنس: بيتزا وباستا بالترفل، كباب الخشخاش، وسلطات، مع غرف عائلية خاصة.',
   'An upscale restaurant a kilometre from UNS: truffle pizza and pasta, khashkhash kebab and salads, with private family rooms.'),
  ('الأقرب بين مطاعم المدينة الراقية إلى السكن، وتقييمه عالٍ مع أكثر من عشرة آلاف مراجعة. مناسب لعشاء مناسبة أو ضيف عزيز.',
   'The closest of Madinah\'s upscale restaurants to UNS, highly rated across more than ten thousand reviews. Right for a celebration or a dear guest.'),
  [WL(8020853, 'Memaz Restaurant & Cafe'), U('https://www.tiktok.com/@a_hazll/video/7306459247078886657', 'a_hazll (TikTok) — Memaz, "not an ad, my own experience"', ('editorial',))],
  aliases=['Memaz', 'Mimaz', 'ميماز', 'مماز'], tags=['near-uns', 'dinner', 'upscale', 'international', 'celebration'], sub='International',
  googleMapsUrl=GM('ميماز مطعم المدينة المنورة'), socials=['https://www.instagram.com/memaz_sa/'],
  order=O(('بيتزا الترفل', 'Truffle pizza'), ('باستا الترفل', 'Truffle pasta'), ('كباب الخشخاش', 'Khashkhash kebab'), ('سلطة الكيل', 'Kale salad')),
  special=('صالة أنيقة وغرف عائلية خاصة، وجلسات داخلية وخارجية.', 'An elegant dining room, private family rooms, and indoor and outdoor seating.'),
  bestTime=('العشاء؛ احجز أو تعال مبكرًا في نهاية الأسبوع.', 'Dinner; book or come early at weekends.'),
  when=['afternoon', 'evening', 'night'], setting='both', familyFriendly=True, reservation='recommended', audience=['families', 'couples', 'groups'],
  social=[T('https://www.tiktok.com/@a_hazll/video/7306459247078886657'), T('https://www.tiktok.com/@sno0ow.white/video/7363231245851069701')], **common)

place('else-mahzur', 'restaurant', 'إلس', 'else', 24.436414, 39.659223, 'google-maps-link',
  ('مطعم عصري على طريق الملك عبدالله بمطبخ عالمي وحلويات فرنسية، على بعد نحو كيلومترين من السكن.',
   'A contemporary restaurant on King Abdullah Road with an international menu and French pastries, about two kilometres from UNS.'),
  ('من أعلى مطاعم المدينة تقييمًا مع آلاف المراجعات. يمدح الرواد كتف الخروف المطهو ببطء وريزوتو الزعفران، ويفتح حتى الثانية فجرًا.',
   'One of Madinah\'s highest-rated restaurants across thousands of reviews. Reviewers praise the slow-braised lamb shoulder and saffron risotto, and it stays open until 2am.'),
  [WL(5986770, 'else, King Abdullah Rd'), U('https://www.tiktok.com/@elseksa', 'else (official TikTok)', ('official',))],
  aliases=['Else', 'إلس', 'السي', 'ايلس'], tags=['near-uns', 'dinner', 'upscale', 'international', 'late-night', 'dessert'], sub='International',
  neighborhood=('مهزور', 'Mahzur'), googleMapsUrl=GM('else restaurant King Abdullah Rd Madinah'), socials=['https://www.tiktok.com/@elseksa'],
  order=O(('سلطة «إي»', 'The E-salad'), ('لوليبوب التندرلوين', 'Tenderloin lollipops'), ('كتف الخروف المطهو ببطء', 'Braised lamb shoulder'), ('ريزوتو الزعفران', 'Saffron risotto')),
  special=('مكان أنيق بإضاءة هادئة، يصلح لعشاء ثنائي أو عائلي.', 'Stylish and softly lit, suited to a dinner for two or with family.'),
  bestTime=('العشاء، أو بعد العشاء لحلى وقهوة.', 'Dinner, or after dinner for dessert and coffee.'),
  hours=H('يوميًا ١٢ ظ–٢ ص', 'daily noon–2am'), hoursChecked=ACC3,
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, audience=['couples', 'families'],
  social=[T('https://www.tiktok.com/@memo_1959f/video/7390371342165495057')], **common)

place('pino-mahzur', 'restaurant', 'بينو', 'Pino', 24.434767, 39.657178, 'google-maps-link',
  ('مطعم إيطالي قريب من السكن: باستا طازجة وبيتزا، وأشهر أطباقه ريغاتوني الترفل الأسود.',
   'An Italian restaurant close to UNS: fresh pasta and pizza, best known for its black truffle rigatoni.'),
  ('أفضل خيار إيطالي في المدينة بحسب آلاف المراجعات وصناع المحتوى المحليين، وعلى بعد نحو ١٫٥ كم من سكن الأنس.',
   'Madinah\'s best Italian option by thousands of reviews and local creators, about 1.5 km from UNS.'),
  [WL(7834974, 'Pino, Mahzur'), U('https://www.tiktok.com/@ask_almadina/video/7195972435605261569', 'Ask Al-Madina (TikTok) — Pino', ('editorial',))],
  aliases=['Pino', 'بينو', 'ايطالي', 'Italian', 'pizza', 'بيتزا', 'باستا'], tags=['near-uns', 'dinner', 'italian', 'international', 'family'], sub='Italian',
  neighborhood=('مهزور', 'Mahzur'), googleMapsUrl=GM('Pino Italian restaurant Mahzur Madinah'), socials=['https://www.instagram.com/pino_ksa/'],
  order=O(('ريغاتوني الترفل الأسود', 'Black truffle rigatoni'), ('كرات الباستا (مقبلات)', 'Pasta balls (starter)'), ('بيتزا جبن الماعز', 'Goat cheese pizza'), ('مارغريتا', 'Margherita')),
  special=('جلسة إيطالية دافئة تناسب العائلة والأصدقاء.', 'A warm Italian-style room that suits families and friends.'),
  bestTime=('الغداء المتأخر أو العشاء؛ الخدمة أبطأ في الذروة.', 'Late lunch or dinner; service slows at peak times.'),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, audience=['families', 'couples', 'groups'],
  social=[T('https://www.tiktok.com/@ask_almadina/video/7195972435605261569'), T('https://www.tiktok.com/@rahaft_/video/7334836951347907860')], **common)

place('redston', 'restaurant', 'ريدستون', 'Redston', 24.45766, 39.668242, 'google-maps-link',
  ('مطعم لحوم وستيك فاخر بملحمة داخل المطعم: واغيو وتوماهوك، وأضلاع غنم، وبرغر تكساس.',
   'A premium steak and meat restaurant with its own butcher counter: wagyu, tomahawk, lamb ribs and a Texas burger.'),
  ('عند أهل المدينة هو العنوان الأول للستيك. يختار الضيف قطعته من الملحمة، ويمدح الرواد الواغيو وكرم الحصص.',
   'For locals it is the first address for steak. Guests pick their cut at the butcher counter, and reviewers praise the wagyu and generous portions.'),
  [WL(12383756, 'Redston, King Abdullah Rd'), U('https://www.tiktok.com/@soonmadinah/video/7477657490230889745', 'Soon Madinah (TikTok) — Redston', ('editorial',)), U('http://www.redston.sa/', 'Redston (official website)', ('official',))],
  aliases=['Redstone', 'Redston', 'ردستون', 'ريدستون', 'steak', 'ستيك'], tags=['dinner', 'upscale', 'steak', 'celebration'], sub='Steakhouse',
  neighborhood=('الدائري الثاني', 'Second Ring Road'), website='http://www.redston.sa/', googleMapsUrl=GM('Redston restaurant Madinah'), socials=['https://www.tiktok.com/@redstonsa'],
  order=O(('ستيك واغيو ريب آي', 'Wagyu ribeye'), ('توماهوك', 'Tomahawk'), ('أضلاع الغنم', 'Lamb ribs'), ('شوربة البروكلي', 'Broccoli soup')),
  special=('أجواء مطعم لحوم فاخر، وجلسات للكبار والصغار وبارتشن.', 'A premium steakhouse room with family seating and partitions.'),
  bestTime=('العشاء، لمناسبة أو ضيف تكرمه.', 'Dinner, for an occasion or a guest you want to honour.'),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, reservation='recommended', audience=['couples', 'families', 'groups'],
  social=[T('https://www.tiktok.com/@redstonsa/video/7393721483110911250'), T('https://www.tiktok.com/@soonmadinah/video/7477657490230889745')], **common)

place('steak-house-alnoor', 'restaurant', 'ستيك هاوس (النور مول)', 'Steak House (Al Noor Mall)', 24.496095, 39.596138, 'google-maps-link',
  ('فرع المدينة من «ستيك هاوس» في النور مول: ستيك واغيو، ريش غنم، ومحطة شوربة وسلطة مع الوجبة.',
   'The Madinah branch of Steak House at Al Noor Mall: wagyu, lamb chops, and a soup and salad station with your meal.'),
  ('افتُتح في ٢٠٢٥ وصار من أعلى مطاعم الستيك تقييمًا. قيمة جيدة لمن يريد ستيك متقن دون رسمية.',
   'Opened in 2025 and quickly among the city\'s highest-rated steak places. Good value for a well-cooked steak without formality.'),
  [WL(14894767, 'Steak House, Al Noor Mall'), U('https://www.tiktok.com/@steakhousesa/video/7494963163977321734', 'Steak House (official TikTok) — Al Noor Mall opening, April 2025', ('official',))],
  aliases=['Steakhouse', 'ستيك هاوس', 'Al Noor Mall'], tags=['dinner', 'steak', 'family'], sub='Steakhouse',
  neighborhood=('العيون (النور مول)', "Al'uyun (Al Noor Mall)"), googleMapsUrl=GM('Steak House Al Noor Mall Madinah'), socials=['https://www.tiktok.com/@steakhousesa'],
  order=O(('ستيك واغيو', 'Wagyu steak'), ('ريش الغنم', 'Lamb chops'), ('محطة الشوربة والسلطة', 'The soup and salad station')),
  special=('داخل مول، بجلسات عائلية مريحة؛ مناسب بعد التسوق.', 'Inside a mall with comfortable family seating; handy after shopping.'),
  bestTime=('الغداء أو العشاء.', 'Lunch or dinner.'),
  when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups'],
  social=[T('https://www.tiktok.com/@steakhousesa/video/7494963163977321734')], **common)

# ------------------------------------------------------------------ International
place('chef-burak', 'restaurant', 'شيف بوراك', 'Chef Burak Gurme', 24.426417, 39.597072, 'google-maps-link',
  ('أول فرع في السعودية للشيف التركي بوراك، في ممشى الهجرة: كباب أضنة، ريش، وكنافة بالقشطة.',
   'Turkish chef Burak\'s first Saudi branch, on the Hijrah Walkway: Adana kebab, lamb chops and kunefe with cream.'),
  ('افتُتح في سبتمبر ٢٠٢٥ وحصد آلاف المراجعات العالية بسرعة. يمدح الرواد الريش والكباب والخدمة، ويقدّم الشاي التركي والفاكهة ضيافة.',
   'Opened in September 2025 and drew thousands of high reviews fast. Reviewers praise the chops, kebabs and service; Turkish tea and fruit come on the house.'),
  [WL(15853756, 'Chef Burak Gurme Madina'), U('https://www.tiktok.com/@soonmadinah/video/7541136009031978258', 'Soon Madinah (TikTok) — Burak opening on Hijrah Walkway, 1 Sep 2025', ('editorial',))],
  aliases=['Burak', 'CZN Burak', 'بوراك', 'تركي', 'Turkish'], tags=['dinner', 'turkish', 'international', 'family', 'new'], sub='Turkish',
  neighborhood=('ممشى الهجرة', 'Hijrah Walkway'), googleMapsUrl=GM('Chef Burak Gurme Madina'), socials=['https://www.instagram.com/chefburakgurmemadinah/'],
  order=O(('ريش الغنم', 'Lamb chops'), ('كباب أضنة', 'Adana kebab'), ('شوربة السلمون بالفطر', 'Creamy mushroom salmon soup'), ('كنافة بالقشطة', 'Kunefe with cream')),
  special=('صالة واسعة على الممشى مع غرفة ألعاب للأطفال.', 'A large room on the walkway with a children\'s playroom.'),
  bestTime=('العشاء، ثم مشي على ممشى الهجرة.', 'Dinner, then a stroll along the Hijrah Walkway.'),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, audience=['families', 'groups'],
  social=[T('https://www.tiktok.com/@soonmadinah/video/7541136009031978258')], **common)

place('woktime', 'restaurant', 'ووك تايم', 'WokTime', 24.426388, 39.595409, 'google-maps-link',
  ('مطعم آسيوي في ممشى الهجرة: أطباق صينية ويابانية وهندية، وعرض تبنياكي على الطاولة.',
   'An Asian restaurant on the Hijrah Walkway: Chinese, Japanese and Indian dishes, with teppanyaki cooked at the table.'),
  ('يعمل منذ ٢٠١٥ وانتقل إلى الممشى، وتقييمه من الأعلى في المدينة. خيار ممتاز حين تريد تغييرًا عن المطبخ العربي.',
   'Running since 2015 and now on the walkway, with one of the highest ratings in the city. A strong choice when you want a change from Arabic food.'),
  [WL(4284572, 'WokTime, Hijrah Walkway'), U('https://www.tiktok.com/@osamajamal.m/video/7498361959230819600', 'Osama Jamal (TikTok) — WokTime: seating, hours, location', ('editorial', 'hours'))],
  aliases=['Wok Time', 'ووك', 'صيني', 'آسيوي', 'Asian', 'Chinese', 'teppanyaki'], tags=['dinner', 'asian', 'international', 'family'], sub='Asian',
  neighborhood=('ممشى الهجرة', 'Hijrah Walkway'), googleMapsUrl=GM('WokTime Hijrah Walkway Madinah'), socials=['https://www.instagram.com/woktimesa/', 'https://www.tiktok.com/@woktime.sa'],
  order=O(('دجاج سيشوان', 'Szechuan chicken'), ('تبنياكي على الطاولة', 'Teppanyaki at the table')),
  special=('جلسات داخلية وخارجية، وتتسع للأعداد الكبيرة؛ يمكن طلب إيقاف الموسيقى.', 'Indoor and outdoor seating for large groups; music can be turned off on request.'),
  bestTime=('العشاء.', 'Dinner.'),
  hours=H('يوميًا ١ م–١ ص', 'daily 1pm–1am'), hoursChecked=ACC3,
  when=['afternoon', 'evening', 'night'], setting='both', familyFriendly=True, audience=['families', 'groups', 'couples'],
  social=[T('https://www.tiktok.com/@osamajamal.m/video/7498361959230819600')], **common)

place('mahmood-kebab', 'restaurant', 'كباب محمود', 'Mahmood Kebab', 24.463682, 39.610771, 'google-maps-link',
  ('مطعم أوزبكي معروف من طشقند، فرعه في الطابق الرابع بمجمع الصافية: بلوف، سمسة، ومشويات.',
   'A well-known Uzbek restaurant from Tashkent, on the fourth floor of the As-Safiyyah complex: plov, samsa and grills.'),
  ('مطبخ نادر في المدينة وبتقييم من الأعلى فيها. يجتمع مع زيارة متحف الصافية في مشوار واحد قريب من الحرم.',
   'A cuisine you rarely find in Madinah, with one of the city\'s top ratings. Pairs with a visit to the As-Safiyyah Museum, close to the Haram.'),
  [WL(12114016, 'Mahmood Kebab, As-Safiyyah'), U('https://mahmoodkebab.com/', 'Mahmood Kebab (official website)', ('official',))],
  aliases=['Mahmoud Kebab', 'Kabab Mahmood', 'محمود كباب', 'أوزبكي', 'Uzbek', 'plov', 'بلوف'], tags=['lunch', 'dinner', 'international', 'near-haram'], sub='Uzbek',
  neighborhood=('الصافية', 'As-Safiyyah'), website='https://mahmoodkebab.com/', googleMapsUrl=GM('Mahmood Kebab As Safiyyah Madinah'),
  order=O(('البلوف الأوزبكي', 'Uzbek plov'), ('السمسة', 'Samsa'), ('الدمبلنغ', 'Dumplings'), ('الكباب', 'Kebabs')),
  special=('في طابق علوي بمجمع الصافية؛ مناسب بعد زيارة المتحف.', 'On an upper floor of the As-Safiyyah complex; easy after the museum.'),
  bestTime=('الغداء أو العشاء بعد زيارة الصافية.', 'Lunch or dinner after As-Safiyyah.'),
  when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'groups', 'pilgrims'],
  social=[T('https://www.tiktok.com/@soonmadinah/video/7572688811256335624', paid=True)], **common)

place('zaitoon-taiba', 'restaurant', 'مطعم زيتون', 'Zaitoon Restaurant', 24.471468, 39.610038, 'google-maps-link',
  ('مطعم باكستاني في مركز طيبة التجاري قرب الحرم: برياني، كراهي، ونهاري.',
   'A Pakistani restaurant in Taiba Commercial Center by the Haram: biryani, karahi and nihari.'),
  ('من أكثر مطاعم المدينة مراجعات على الإطلاق، بتقييم مرتفع ثابت. خيار مضمون لوجبة مشبعة بين الصلوات.',
   'One of the most-reviewed restaurants in Madinah, with a consistently high rating. A safe, filling meal between prayers.'),
  [WL(5734899, 'Zaitoon Restaurant, Taiba Commercial Center'), U('https://zaitoonksa.com/', 'Zaitoon (official website)', ('official',))],
  aliases=['Zaytoon', 'زيتون', 'باكستاني', 'Pakistani', 'biryani', 'برياني'], tags=['near-haram', 'lunch', 'dinner', 'international'], sub='Pakistani',
  neighborhood=('المنطقة المركزية', 'Central area'), website='https://zaitoonksa.com/', googleMapsUrl=GM('Zaitoon Restaurant Taiba Commercial Center Madinah'),
  order=O(('برياني لحم', 'Mutton biryani'), ('كراهي دجاج', 'Chicken karahi'), ('نهاري', 'Nihari'), ('ميلك شيك مانجو', 'Mango milkshake')),
  special=('في الطابق الأول من مركز طيبة؛ لا يقدّم خبز النان، فاطلب الكراهي مع الرز.', 'On the first floor of Taiba Center; no naan, so pair the karahi with rice.'),
  bestTime=('بين الظهر والعصر، أو بعد العشاء.', 'Between Dhuhr and Asr, or after Isha.'),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, audience=['pilgrims', 'families', 'groups'], **common)

place('sea-spice', 'restaurant', 'سي سبايس', 'Sea Spice', 24.471167, 39.610657, 'google-maps-link',
  ('مطعم مأكولات بحرية في مركز طيبة قرب الحرم، بنكهات هندية وبنغالية.',
   'A seafood restaurant in Taiba Center by the Haram, with Indian and Bangladeshi flavours.'),
  ('من أعلى المطاعم تقييمًا في المنطقة المركزية، وبديل جيد للبرياني المعتاد قرب الحرم.',
   'One of the highest-rated restaurants in the central area, and a good alternative to the usual biryani near the Haram.'),
  [WL(7537396, 'Sea Spice Restaurant, Taiba Center')],
  aliases=['Sea Spice', 'سي سبايس', 'seafood', 'سمك'], tags=['near-haram', 'seafood', 'lunch', 'dinner'], sub='Seafood',
  neighborhood=('المنطقة المركزية', 'Central area'), googleMapsUrl=GM('Sea Spice Restaurant Taiba Madinah'),
  order=O(('السمك المشوي', 'Grilled fish'), ('الروبيان بالبهارات', 'Spiced prawns')),
  bestTime=('الغداء بعد الظهر.', 'Lunch after Dhuhr.'),
  when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['pilgrims', 'families'], **common)

place('chopper', 'restaurant', 'تشوبر', 'Chopper', 24.424772, 39.593716, 'google-maps-link',
  ('مطعم لحوم مدخّنة وبرغر في ممشى الهجرة: بريسكت، أضلاع تكساس، وبرغر أنغوس مزدوج.',
   'A smoked-meat and burger house on the Hijrah Walkway: brisket, Texas ribs and a double Angus burger.'),
  ('أفضل خيار للبرغر واللحوم المدخّنة بحسب المراجعات، بأسعار يصفها الرواد بالمعقولة وجلسات عائلية.',
   'The pick for burgers and smoked meat by reviews, at prices reviewers call fair, with family seating.'),
  [WL(7537405, 'Chopper, Hijrah Walkway'), U('https://www.tiktok.com/@osamajamal.m/video/7302782784240798977', 'Osama Jamal (TikTok) — Chopper smoked meats', ('editorial',))],
  aliases=['Chopper', 'تشوبر', 'شوبر', 'burger', 'برجر', 'برغر', 'BBQ', 'smoked'], tags=['dinner', 'burger', 'bbq', 'family', 'friends'], sub='Burgers and BBQ',
  neighborhood=('ممشى الهجرة', 'Hijrah Walkway'), googleMapsUrl=GM('Chopper Hijrah Walkway Madinah'), socials=['https://www.tiktok.com/@chopper.rest'],
  order=O(('برغر «سيغنتشر بلس» أنغوس مزدوج', 'Signature Plus double Angus burger'), ('صندوق أضلاع تكساس', 'Texas rib sampler box'), ('سلايدر البريسكت', 'Brisket sliders'), ('البطاطس المقطّعة السميكة', 'Thick-cut chips')),
  special=('جلسات عائلية ومنفصلة؛ يزدحم بعد المغرب والعشاء.', 'Family and separate seating; busy after Maghrib and Isha.'),
  bestTime=('قبل المغرب لتسبق الزحام.', 'Before Maghrib, ahead of the crowd.'),
  when=['afternoon', 'evening', 'night'], setting='indoor', familyFriendly=True, audience=['groups', 'families'],
  social=[T('https://www.tiktok.com/@osamajamal.m/video/7302782784240798977')], **common)

place('makan-almasi', 'restaurant', 'مكان الماسي', 'Makan Almasi', 24.425063, 39.597813, 'google-maps-link',
  ('مطعم فطور وبرانش في ممشى الهجرة، بصحن فطور كبير للمشاركة وغرفة خاصة للمناسبات.',
   'A breakfast and brunch restaurant on the Hijrah Walkway, with a big sharing breakfast plate and a private room for occasions.'),
  ('خيار مريح لبرانش هادئ مع العائلة أو الصديقات، وجلساته واسعة.',
   'An easy pick for an unhurried brunch with family or friends, with roomy seating.'),
  [WL(2917782, 'Makan Almasi, Hijrah Walkway')],
  aliases=['Makan Almasi', 'مكان الماسي', 'برانش', 'brunch'], tags=['breakfast', 'brunch', 'family'], sub='Breakfast and brunch',
  neighborhood=('ممشى الهجرة', 'Hijrah Walkway'), googleMapsUrl=GM('Makan Almasi Hijrah Walkway Madinah'),
  order=O(('صحن «مكان» للفطور (للمشاركة)', 'The Makan breakfast plate (to share)'), ('كيش السبانخ والجبن', 'Spinach and cheese quiche')),
  special=('جلسات مريحة وغرفة VIP مزيّنة للمناسبات الصغيرة.', 'Comfortable seating and a decorated VIP room for small celebrations.'),
  bestTime=('الضحى لبرانش هادئ.', 'Late morning for a calm brunch.'),
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True, audience=['families', 'groups'], **common)

# ------------------------------------------------------------------ Breakfast cafés and coffee
place('kaboun', 'cafe', 'كابون', 'Kaboun', 24.493792, 39.582785, 'google-maps-link',
  ('مقهى فطور بتفاصيل جميلة يفتح من الفجر: برشيتا البيض، كرواسون الحلوم، وكرك.',
   'A breakfast café full of nice details, open from dawn: egg bruschetta, halloumi croissant and karak.'),
  ('من أجمل أماكن الفطور العصري في المدينة بحسب صناع المحتوى المحليين، ويفتح من الخامسة صباحًا.',
   'One of the prettiest modern breakfast spots in Madinah by local creators\' accounts, open from 5am.'),
  [WL(9826574, 'Kaboun, Bir Uthman'), U('https://www.tiktok.com/@ask_almadina/video/7237912869004709121', 'Ask Al-Madina (TikTok) — Kaboun', ('editorial',))],
  aliases=['Kaboun', 'Kabun', 'كابون', 'فطور', 'breakfast'], tags=['breakfast', 'brunch', 'coffee'], sub='Breakfast café',
  neighborhood=('بئر عثمان', 'Bir Uthman'), googleMapsUrl=GM('Kaboun cafe Madinah'), socials=['https://www.instagram.com/kaboun.sa/', 'https://www.tiktok.com/@kaboun.sa'],
  order=O(('برشيتا البيض', 'Egg bruschetta'), ('كرواسون الحلوم', 'Halloumi croissant'), ('شاي الكرك', 'Karak tea')),
  special=('ديكور مدروس وتفاصيل جميلة؛ مناسب للصديقات وللفطور الهادئ.', 'Considered décor and pretty details; good for friends and a calm breakfast.'),
  bestTime=('الصباح الباكر بعد الفجر.', 'Early morning after Fajr.'),
  hours=H('يوميًا ٥ ص–٧ م', 'daily 5am–7pm'), hoursChecked=ACC3,
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True, audience=['couples', 'groups', 'solo'],
  social=[T('https://www.tiktok.com/@ask_almadina/video/7237912869004709121')], **common)

place('36ml-coffee', 'cafe', 'ستة وثلاثين مل', '36ml Coffee', 24.430358, 39.585436, 'google-maps-link',
  ('مقهى مختص صغير يعرفه محبو القهوة: V60 مضبوط، سبانش لاتيه بارد، وتيراميسو.',
   'A small specialty café coffee lovers know: well-made V60, iced Spanish latte and tiramisu.'),
  ('تقييمه من الأعلى بين المقاهي المختصة؛ للقهوة نفسها أكثر من الجلسة.',
   'Among the top-rated specialty cafés; you come for the coffee itself more than the room.'),
  [WL(7455590, '36ml Coffee')],
  aliases=['36 ml', '36ml', 'ستة وثلاثين', 'V60', 'specialty coffee', 'قهوة مختصة'], tags=['specialty-coffee', 'coffee'], sub='Specialty coffee',
  neighborhood=('القصواء', 'Al Qaswa'), googleMapsUrl=GM('ستة وثلاثين مل كوفي المدينة المنورة'), socials=['https://www.instagram.com/36ml_m/'],
  order=O(('V60 (قهوة مقطّرة)', 'V60 pour-over'), ('سبانش لاتيه بارد', 'Iced Spanish latte'), ('تيراميسو', 'Tiramisu')),
  special=('مكان صغير؛ كثيرون يأخذون قهوتهم ويمضون.', 'A small space; many take their coffee to go.'),
  bestTime=('الصباح.', 'Morning.'),
  when=['morning', 'afternoon'], setting='indoor', audience=['solo', 'couples'], **common)

place('kiffa-quba', 'cafe', 'كِفّة (طريق قباء)', 'Kiffa (Quba Road)', 24.440485, 39.615767, 'google-maps-link',
  ('فرع محمصة كِفّة على طريق قباء، ومن نوافذه يرى بعض الرواد مآذن المسجد النبوي.',
   'Kiffa\'s branch on Quba Road; some reviewers see the minarets of the Prophet\'s Mosque from its windows.'),
  ('كِفّة من أكثر أسماء القهوة المختصة ثقة في المدينة، وهذا الفرع على الطريق بين السكن وقباء.',
   'Kiffa is among Madinah\'s most trusted specialty-coffee names, and this branch sits on the road between UNS and Quba.'),
  [WL(5986776, 'Kiffa Roaster Cafe, Quba Rd'), U('https://kiffa.sa/', 'Kiffa (official website)', ('official',))],
  aliases=['Kiffa', 'Kaffa', 'كفة', 'كفه', 'كِفّة'], tags=['specialty-coffee', 'coffee', 'view'], sub='Specialty coffee',
  neighborhood=('الدويمة (طريق قباء)', 'Al Duwaimah (Quba Rd)'), website='https://kiffa.sa/', googleMapsUrl=GM('Kiffa Roaster Cafe Quba Road Madinah'), socials=['https://www.tiktok.com/@kiffaroaster'],
  order=O(('سبانش لاتيه بارد', 'Iced Spanish latte'), ('فلات وايت', 'Flat white'), ('تشيز كيك التمر', 'Date cheesecake')),
  special=('جلسة داخلية بنوافذ واسعة.', 'Indoor seating with wide windows.'),
  bestTime=('الصباح قبل زيارة قباء، أو العصر.', 'Morning before visiting Quba, or late afternoon.'),
  when=['morning', 'afternoon', 'evening'], setting='indoor', audience=['solo', 'couples'],
  social=[T('https://www.tiktok.com/@kiffaroaster/video/7567008929201310994')], **common)

place('tyam-cafe', 'cafe', 'تيام كافيه', 'Tyam Café', 24.46325, 39.665255, 'google-maps-link',
  ('مقهى مختص في الخالدية مفتوح على مدار الساعة، بحلويات مقدَّمة بعناية.',
   'A specialty café in Al Khalidiyah, open around the clock, with carefully presented desserts.'),
  ('تقييم مرتفع ومراجعات حديثة كثيرة، وساعاته تناسب ما بعد العشاء أو قبل الفجر.',
   'Highly rated with many recent reviews, and its hours suit late evenings or pre-dawn.'),
  [WL(15845360, 'Tyam Cafe, Al Khalidiyah'), U('https://www.tiktok.com/@tyamcafe/video/7517382968705420552', 'Tyam Cafe (official TikTok)', ('official',))],
  aliases=['Tyam', 'Taim', 'تيام'], tags=['specialty-coffee', 'coffee', 'dessert', '24h', 'late-night'], sub='Specialty coffee',
  neighborhood=('الخالدية', 'Al Khalidiyah'), googleMapsUrl=GM('Tyam Cafe Al Khalidiyah Madinah'), socials=['https://linktr.ee/tyam.cafe', 'https://www.tiktok.com/@tyamcafe'],
  order=O(('إسبريسو وقهوة مختصة', 'Espresso and specialty coffee'), ('حلويات المقهى', 'The café\'s plated desserts')),
  bestTime=('المساء وما بعد العشاء.', 'Evening and after Isha.'),
  hours=H('٢٤ ساعة', 'open 24 hours'), hoursChecked=ACC3,
  when=['morning', 'afternoon', 'evening', 'night'], setting='indoor', audience=['couples', 'groups', 'solo'],
  social=[T('https://www.tiktok.com/@tyamcafe/video/7517382968705420552')], **common)

place('asif-cafe', 'cafe', 'عسيف', 'Asif Café', 24.436204, 39.675108, 'google-maps-link',
  ('مقهى مختص قرب السكن مفتوح على مدار الساعة، اشتهر بالتشيز كيك وكيكة التمر الموسمية.',
   'A specialty café near UNS, open around the clock, known for its cheesecake and seasonal date cake.'),
  ('يراهن عليه صناع المحتوى المحليون بأنه «ألذ تشيز كيك في المدينة»، وعلى بعد نحو ٣٫٥ كم من سكن الأنس.',
   'Local creators bet on it as "the best cheesecake in Madinah", and it is about 3.5 km from UNS.'),
  [WL(7455603, 'Asif Cafe, Mudhainib'), U('https://www.tiktok.com/@aamjadu/video/7325924166530551042', 'aamjadu (TikTok) — Asif cheesecake', ('editorial',))],
  aliases=['Asif', 'Aseef', 'عسيف', 'آسف', 'cheesecake', 'تشيز كيك'], tags=['near-uns', 'specialty-coffee', 'coffee', 'dessert', '24h'], sub='Specialty coffee and cheesecake',
  neighborhood=('المدينيب', 'Mudhainib'), googleMapsUrl=GM('Asif Cafe Mudhainib Madinah'), socials=['https://www.instagram.com/asifcoffee/', 'https://www.tiktok.com/@asif.cafe'],
  order=O(('التشيز كيك', 'Cheesecake'), ('كيكة التمر (موسمية)', 'Date cake (seasonal)'), ('القهوة المختصة', 'Specialty coffee')),
  special=('تصميم داخلي هادئ، يناسب جلسة قهوة طويلة.', 'A calm interior suited to a long coffee.'),
  bestTime=('العصر أو المساء.', 'Late afternoon or evening.'),
  hours=H('٢٤ ساعة', 'open 24 hours'), hoursChecked=ACC3,
  when=['morning', 'afternoon', 'evening', 'night'], setting='indoor', audience=['couples', 'solo', 'groups'],
  social=[T('https://www.tiktok.com/@aamjadu/video/7325924166530551042'), T('https://www.tiktok.com/@med_cafes/video/7362624960243813639')], **common)

place('maknoon-cafe', 'cafe', 'مكنون كافيه', 'Maknoon Café', 24.456941, 39.588997, 'google-maps-link',
  ('مقهى مختص هادئ في العصيفرين مفتوح على مدار الساعة.',
   'A quiet specialty café in Al Usayfirin, open around the clock.'),
  ('تقييم مرتفع ومستقر؛ بعض الرواد يرون أسعاره أعلى من غيره، لكنه يُمدح على هدوئه وجودته.',
   'A high, steady rating; some reviewers find it pricier than others, but praise its calm and quality.'),
  [WL(15845370, 'Maknoon cafe, Al Usayfirin')],
  aliases=['Maknoon', 'مكنون'], tags=['specialty-coffee', 'coffee', '24h', 'work-friendly'], sub='Specialty coffee',
  neighborhood=('العصيفرين', 'Al Usayfirin'), googleMapsUrl=GM('Maknoon cafe Madinah'), socials=['https://linktr.ee/maknooncafe'],
  order=O(('قهوة اليوم', 'Coffee of the day'), ('حلى المقهى', 'House desserts')),
  bestTime=('أي وقت؛ أهدأ صباحًا.', 'Any time; calmest in the morning.'),
  hours=H('٢٤ ساعة', 'open 24 hours'), hoursChecked=ACC3,
  when=['morning', 'afternoon', 'evening', 'night'], setting='indoor', audience=['solo', 'remote-workers', 'couples'], **common)

place('etruh-cafe', 'cafe', 'اطرح كافيه', 'Etruh Café', 24.458944, 39.608979, 'google-maps-link',
  ('مقهى مسائي بطابع تراثي: قهوة تركية، شاي مغربي بالنعناع، وتشيز كيك التمر.',
   'An evening café with a heritage feel: Turkish coffee, Moroccan mint tea and date cheesecake.'),
  ('جلسة مسائية بطابع قديم قريبة من وسط المدينة، يحبها من يريد شايًا وحديثًا أكثر من القهوة المختصة.',
   'An old-style evening sit-down near the centre, for those who want tea and conversation more than specialty coffee.'),
  [WL(7455585, 'Etruh Cafe, Al Jumah')],
  aliases=['Etruh', 'Itruh', 'اطرح', 'أطرح'], tags=['coffee', 'evening', 'saudi-coffee', 'heritage'], sub='Café',
  neighborhood=('الجمعة', 'Al Jumah'), googleMapsUrl=GM('Etruh Cafe Madinah'), socials=['https://www.instagram.com/etruh__cafe/'],
  order=O(('القهوة التركية', 'Turkish coffee'), ('الشاي المغربي بالنعناع', 'Moroccan mint tea'), ('تشيز كيك التمر', 'Date cheesecake')),
  special=('ديكور تراثي وجلسات مسائية دافئة.', 'Heritage décor and warm evening seating.'),
  bestTime=('بعد المغرب.', 'After Maghrib.'),
  hours=H('يوميًا ٥ م–٢ ص', 'daily 5pm–2am'), hoursChecked=ACC3,
  when=['evening', 'night'], setting='indoor', audience=['groups', 'couples'], **common)

# ------------------------------------------------------------------ Sweets and bakeries
place('saweeg', 'dessert', 'سويق', 'Saweeg', 24.436935, 39.615894, 'google-maps-link',
  ('محل حلى مديني يعيد تقديم التلبينة: آيس كريم التلبينة، والتلبينة الحارة والباردة، وتشيز كيك.',
   'A Madani dessert shop reinventing talbina: talbina ice cream, hot and cold talbina, and cheesecake.'),
  ('فكرة محلية خالصة قرب قباء، وتقييمه من الأعلى في المدينة. حلى تجربه هنا ولا تجده في مكان آخر.',
   'A purely local idea near Quba, with one of the highest ratings in the city. A sweet you try here and won\'t find elsewhere.'),
  [WL(13951158, 'Saweeg, Al Khatim'), U('https://www.tiktok.com/@saweeg.sa/video/7540817365852900616', 'Saweeg (official TikTok)', ('official',))],
  aliases=['Saweeg', 'Suwaiq', 'سويق', 'تلبينة', 'talbina'], tags=['dessert', 'sweets', 'madani-food', 'quba'], sub='Madani desserts',
  neighborhood=('مقصد قباء (الخاتم)', 'Maqsad Quba (Al Khatim)'), googleMapsUrl=GM('سويق تلبينة المدينة المنورة'), socials=['https://linktr.ee/saweeg', 'https://www.tiktok.com/@saweeg.sa'],
  order=O(('آيس كريم التلبينة', 'Talbina ice cream'), ('التلبينة الحارة أو الباردة', 'Hot or cold talbina'), ('تشيز كيك', 'Cheesecake')),
  special=('محل صغير؛ مناسب لحلى بعد المغرب في قباء.', 'A small shop; a sweet stop after Maghrib at Quba.'),
  bestTime=('بعد العصر أو المغرب؛ يفتح عصرًا.', 'After Asr or Maghrib; it opens in the afternoon.'),
  when=['afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['families', 'couples', 'pilgrims'],
  social=[T('https://www.tiktok.com/@saweeg.sa/video/7540817365852900616'), T('https://www.tiktok.com/@rhoom_1/video/7539649694713023752')], **common)

place('ecleel-cafe', 'cafe', 'إكليل كافيه', 'Ecleel Café', 24.496115, 39.593397, 'google-maps-link',
  ('مقهى ومخبز حلويات خلف النور مول، تشتهر فيه تشيز كيك الفستق بالورد والكيك.',
   'A café and cake bakery behind Al Noor Mall, best known for its pistachio-rose cheesecake and cakes.'),
  ('لمن يريد حلى جميلًا مع القهوة، أو كيكة لمناسبة صغيرة.',
   'For a beautiful dessert with your coffee, or a cake for a small occasion.'),
  [WL(9416861, 'Ecleel cafe, Al Salam')],
  aliases=['Ecleel', 'Ekleel', 'إكليل', 'اكليل'], tags=['coffee', 'dessert', 'bakery', 'cake'], sub='Café and cakes',
  neighborhood=('السلام (خلف النور مول)', 'Al Salam (behind Al Noor Mall)'), googleMapsUrl=GM('Ecleel cafe Madinah'),
  order=O(('تشيز كيك الفستق بالورد', 'Pistachio-rose cheesecake'), ('الكيك', 'Cakes')),
  bestTime=('العصر.', 'Late afternoon.'),
  hours=H('٨:٣٠ ص–١٢ ل، والجمعة من ٣:٣٠ م', '8:30am–midnight; Friday from 3:30pm'), hoursChecked=ACC3,
  when=['morning', 'afternoon', 'evening'], setting='indoor', familyFriendly=True, audience=['couples', 'families', 'groups'],
  social=[T('https://www.tiktok.com/@sami0544/video/7573192636857715989')], **common)

place('waten-bakery', 'bakery', 'مخبز واتن', 'Waten Bakery', 24.470615, 39.656874, 'google-maps-link',
  ('مخبز معجنات في الخالدية: فطيرة الفيتا، دنش الفراولة، وبريوش طري.',
   'A pastry bakery in Al Khalidiyah: feta pie, strawberry danish and a soft brioche.'),
  ('معجنات يصفها الرواد بالخفيفة وغير الدسمة وبأسعار معقولة؛ مناسب لفطور سريع أو زاد للطريق.',
   'Pastries reviewers call light, not greasy and fairly priced; good for a quick breakfast or a road snack.'),
  [WL(12010295, 'Waten Bakery, Al Khalidiyyah')],
  aliases=['Waten', 'واتن', 'مخبز', 'bakery', 'معجنات'], tags=['breakfast', 'bakery', 'budget'], sub='Bakery',
  neighborhood=('الخالدية', 'Al Khalidiyyah'), googleMapsUrl=GM('Waten Bakery Al Khalidiyyah Madinah'), socials=['https://linktr.ee/watenbakery'],
  order=O(('فطيرة الفيتا', 'Feta mix pie'), ('دنش الفراولة', 'Strawberry danish'), ('البريوش', 'Brioche')),
  bestTime=('الصباح بعد السابعة.', 'Morning, from 7am.'),
  hours=H('٧ ص–١١ م (الخميس حتى ١٢ل، والجمعة ٧–١١ ص ثم ١ م–١٢ ل)', '7am–11pm (Thursday to midnight; Friday 7–11am, then 1pm–midnight)'), hoursChecked=ACC3,
  when=['morning', 'afternoon'], setting='indoor', familyFriendly=True, audience=['families', 'solo'], **common)

# ------------------------------------------------------------------ On the map only (good, not top picks)
mapc = {**common, 'layer': 'map'}
place('the-view-sultana', 'restaurant', 'ذا فيو', 'The View', 24.486909, 39.57599, 'google-maps-link',
  ('مطعم بإطلالة بانورامية على طريق سلطانة، بقائمة واسعة من الستيك إلى المندي.',
   'A restaurant with panoramic views on Sultana Road and a wide menu from steak to mandi.'),
  ('الإطلالة والمساحة أقوى ما فيه؛ التقييم أقل من اختياراتنا الأولى والأسعار مرتفعة نسبيًا.',
   'The view and space are its strengths; it rates below our top picks and prices run high.'),
  [WL(12526468, 'The View, Sultana Rd')],
  aliases=['The View', 'ذا فيو', 'view'], tags=['view', 'dinner', 'late-night'], sub='International',
  neighborhood=('سلطانة', 'Sultana'), googleMapsUrl=GM('The View restaurant Sultana Road Madinah'),
  when=['evening', 'night'], setting='both', familyFriendly=True, audience=['groups', 'families'], **mapc)

place('cacao-and-more', 'cafe', 'كاكاو آند مور', 'Cacao & More', 24.467719, 39.548238, 'google-maps-link',
  ('مقهى ومطعم حلويات في غاردن بلازا بالعزيزية: وافل، كيك النوتيلا، وفطور غربي.',
   'A café and dessert restaurant in Garden Plaza, Al Aziziyah: waffles, Nutella fudge cake and Western breakfast.'),
  ('محبوب لحلوياته وحصصه الكبيرة، مع شكاوى من بطء الخدمة ونفاد بعض الأصناف.',
   'Loved for its desserts and big portions, with complaints about slow service and items running out.'),
  [WL(792919, 'Cacao & More, Garden Plaza')],
  aliases=['Kakao and more', 'Cacao', 'كاكاو'], tags=['dessert', 'breakfast'], sub='Café and desserts',
  neighborhood=('العزيزية (غاردن بلازا)', 'Al Aziziyah (Garden Plaza)'), googleMapsUrl=GM('Cacao & More Garden Plaza Madinah'), socials=['https://www.instagram.com/cacaoandmore_sa/'],
  when=['morning', 'afternoon', 'evening'], setting='indoor', familyFriendly=True, **mapc)

place('noodon', 'restaurant', 'نودن', 'Noodon', 24.478117, 39.58844, 'google-maps-link',
  ('مطعم نودلز ورامن آسيوي في حي الفتح.', 'An Asian noodle and ramen restaurant in Al Fath.'),
  ('خيار جيد لمحبي الرامن، بتقييم مرتفع وعدد مراجعات أقل.', 'A good pick for ramen lovers, with a high rating on fewer reviews.'),
  [WL(2634005, 'Noodon, Al Fath')],
  aliases=['Noodon', 'نودن', 'ramen', 'رامن', 'noodles'], tags=['asian', 'international'], sub='Asian noodles',
  neighborhood=('الفتح', 'Al Fath'), googleMapsUrl=GM('Noodon Madinah'), socials=['https://www.instagram.com/noodon.sa/'],
  when=['afternoon', 'evening'], setting='indoor', **mapc)
