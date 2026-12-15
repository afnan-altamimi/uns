from common import place, SRC
OV, OSM = SRC['ov'], SRC['osm']
E = dict(curated=True, editorialBasis='verified-fact')
place('maternity-children-hospital', 'hospital', 'مستشفى النساء والولادة والأطفال', 'Maternity and Children Hospital', 24.43976, 39.639299, 'overture',
  ('مستشفى حكومي للنساء والولادة والأطفال، من مستشفيات مدينة الملك سلمان الطبية، وهو أقرب مستشفى إلى سكن الأنس.', 'A government maternity and children’s hospital, part of King Salman Medical City, and the nearest hospital to UNS.'),
  ('للعائلات المسافرة مع أطفال أو حوامل: طوارئ أطفال وولادة على بُعد نحو كيلومتر.', 'For families travelling with children or expectant mothers: paediatric and maternity emergency care about a kilometre away.'),
  [OV(), SRC['url']('https://www.moh.gov.sa/en/ministry/mediacenter/news/pages/news-2021-02-01-008.aspx', 'Ministry of Health — Madinah hospitals complex named after King Salman (2021)', ('official',))],
  aliases=['MCH', 'Maternity hospital', 'مستشفى الولادة', 'King Salman Medical City'], tags=['near-uns', 'emergency', 'children'], phone='+966148499999',
  verificationStatus='verified', operationalStatus='operating', neighborhood=('مهزور', 'Mahzur'), **E)
place('madinah-general-hospital', 'hospital', 'مستشفى المدينة المنورة العام', 'Al Madinah General Hospital', 24.442601, 39.640712, 'overture',
  ('مستشفى حكومي عام ضمن مدينة الملك سلمان الطبية، بطوارئ للبالغين.', 'A government general hospital within King Salman Medical City, with adult emergency care.'),
  ('أقرب مستشفى عام بطوارئ للبالغين إلى سكن الأنس.', 'The nearest general hospital with adult emergency care to UNS.'),
  [OV(), SRC['url']('https://www.moh.gov.sa/en/ministry/mediacenter/news/pages/news-2021-02-01-008.aspx', 'Ministry of Health — Madinah hospitals complex named after King Salman (2021)', ('official',))],
  aliases=['Madinah Hospital', 'General Hospital', 'مستشفى المدينة'], tags=['near-uns', 'emergency'], phone='+966148136001',
  verificationStatus='verified', operationalStatus='operating', **E)
place('madina-national-hospital', 'hospital', 'مستشفى المدينة الوطني', 'Madina National Hospital', 24.445643, 39.642376, 'overture',
  ('مستشفى خاص على طريق الأمير عبدالمجيد (الحزام) على بُعد نحو ٢ كم من سكن الأنس.', 'A private hospital on Prince Abdulmajeed Road (Al-Hezam), about 2 km from UNS.'),
  ('بديل خاص قريب للعيادات والطوارئ لمن لديه تأمين أو يفضل القطاع الخاص.', 'A nearby private option for clinics and emergencies, if you have insurance or prefer private care.'),
  [OV(), SRC['url']('http://www.mnh.com.sa/', 'Madina National Hospital (official website)', ('official',))],
  aliases=['MNH', 'National Hospital'], tags=['near-uns', 'private'], website='http://www.mnh.com.sa/', phone='+966148444444', verificationStatus='verified', operationalStatus='operating', **E)
place('al-dar-hospital', 'hospital', 'مستشفى الدار الخاص', 'Al Dar Private Hospital', 24.441441, 39.620045, 'overture',
  ('مستشفى خاص على طريق قباء.', 'A private hospital on Quba Road.'),
  ('خيار خاص آخر في الطريق بين سكن الأنس وقباء.', 'Another private option on the way between UNS and Quba.'),
  [OV(), SRC['url']('http://www.aldarhospital.com', 'Al Dar Hospital (official website)', ('official',))],
  aliases=['Al Dar Hospital', 'مستشفى الدار'], tags=['private'], website='http://www.aldarhospital.com', phone='+966148677777', verificationStatus='partially-verified', **E)
place('eye-specialist-center', 'clinic', 'المركز التخصصي للعيون', 'Eye Specialist Center', 24.436163, 39.634716, 'overture',
  ('مركز خاص لطب العيون قريب من سكن الأنس.', 'A private ophthalmology centre close to UNS.'),
  ('مفيد لمن يحتاج فحص نظر أو عناية بالعين أثناء الإقامة.', 'Useful if you need an eye check or eye care during your stay.'),
  [OV(), SRC['url']('http://www.esc.med.sa/', 'Eye Specialist Center (official website)', ('official',))],
  aliases=['ESC', 'عيون', 'eye clinic'], tags=['near-uns'], website='http://www.esc.med.sa/', phone='+966148493344', verificationStatus='partially-verified', **E)
place('united-clinics', 'clinic', 'العيادات المتحدة', 'United Clinics', 24.4327754, 39.6339466, 'osm',
  ('مجمع عيادات عامة قريب جدًا من سكن الأنس.', 'A general medical clinic complex very close to UNS.'),
  ('لزيارة طبيب عام دون الذهاب إلى مستشفى.', 'For a GP visit without going to a hospital.'),
  [OSM(7997293655), OV()], aliases=['United Medical Clinics', 'عيادات'], tags=['near-uns'], verificationStatus='partially-verified', **E)
place('shifa-taibah-polyclinic', 'clinic', 'مجمع شفاء طيبة الطبي', 'Shifa Taibah Polyclinic', 24.447085, 39.644461, 'overture',
  ('مجمع عيادات على طريق سعد بن خيثمة (الحزام سابقًا).', 'A polyclinic on Saad bin Khaythama Road (formerly Al-Hezam).'),
  ('عيادات متعددة التخصصات على بعد دقائق بالسيارة.', 'Multi-speciality clinics a few minutes’ drive away.'),
  [OV()], aliases=['Shifa clinic', 'شفاء'], tags=['near-uns'], verificationStatus='partially-verified', **E)
place('nahdi-pharmacy-as-sad', 'pharmacy', 'صيدلية النهدي (حي السد)', 'Nahdi Pharmacy (As Sad)', 24.422337, 39.637387, 'overture',
  ('فرع لسلسلة صيدليات النهدي السعودية قرب بوليفارد المحمدية.', 'A branch of Saudi pharmacy chain Nahdi near Al Mohammadiyah Boulevard.'),
  ('أقرب صيدلية سلسلة كبيرة إلى سكن الأنس.', 'The nearest large-chain pharmacy to UNS.'),
  [OV(), SRC['url']('https://www.nahdionline.com/', 'Nahdi (official website)', ('official',))],
  aliases=['Nahdi', 'النهدي', 'pharmacy'], tags=['near-uns'], website='https://www.nahdionline.com/', phone='+966920024673', verificationStatus='verified', **E)
place('nahdi-pharmacy-shuraybat', 'pharmacy', 'صيدلية النهدي (الشريبات)', 'Nahdi Pharmacy (Ash Shuraybat)', 24.446369, 39.643754, 'overture',
  ('فرع آخر لصيدليات النهدي شمال سكن الأنس.', 'Another Nahdi branch north of UNS.'),
  ('بديل قريب على طريق المستشفيات.', 'A nearby alternative on the hospital road.'),
  [OV(), SRC['url']('https://www.nahdionline.com/', 'Nahdi (official website)', ('official',))],
  aliases=['Nahdi', 'النهدي'], tags=['near-uns'], website='https://www.nahdionline.com/', verificationStatus='partially-verified', **E)
place('adam-pharmacy-rawabi', 'pharmacy', 'صيدلية آدم (الروابي)', 'Adam Pharmacy (Ar Rawabi)', 24.428382, 39.654124, 'overture',
  ('فرع لصيدليات آدم على طريق علي بن أبي طالب في حي الروابي.', 'A branch of Adam Pharmacies on Ali ibn Abi Talib Road in Ar Rawabi.'),
  ('صيدلية قريبة شرق السكن.', 'A pharmacy close by to the east.'),
  [OV(), SRC['url']('https://www.adamonline.com/', 'Adam Pharmacies (official website)', ('official',))],
  aliases=['Adam', 'آدم'], tags=['near-uns'], website='https://www.adamonline.com/', verificationStatus='partially-verified', **E)
place('alraya-mahzur', 'supermarket', 'أسواق الراية (مهزور)', 'Al Raya Supermarket (Mahzur)', 24.442132, 39.656562, 'overture',
  ('سوبرماركت من سلسلة الراية على طريق القصيم–ينبع، الأقرب من نوعه إلى سكن الأنس.', 'An Al Raya supermarket on the Qassim–Yanbu road, the nearest of its kind to UNS.'),
  ('لتموين الإقامة: خضار وفواكه ومخبوزات ومستلزمات يومية.', 'For stocking up: produce, bakery items and daily essentials.'),
  [OV(), SRC['osm'](4620577990), SRC['url']('https://www.alraya.com.sa/', 'Al Raya (official website)', ('official',))],
  aliases=['Alraya', 'الراية', 'supermarket'], tags=['near-uns', 'groceries'], website='https://www.alraya.com.sa/', verificationStatus='verified', **E)
place('othaim-south', 'supermarket', 'أسواق العثيم (جنوب السكن)', 'Othaim Markets (south of UNS)', 24.405408, 39.65493, 'overture',
  ('فرع لأسواق العثيم جنوب سكن الأنس.', 'A branch of Othaim Markets south of UNS.'),
  ('بديل للتموين بأسعار معتدلة.', 'An alternative for groceries at moderate prices.'),
  [OV(), SRC['url']('https://www.othaimmarkets.com/', 'Othaim Markets (official website)', ('official',))],
  aliases=['Othaim', 'العثيم'], tags=['groceries'], website='https://www.othaimmarkets.com/', verificationStatus='partially-verified', **E)
place('emirates-nbd-atm-boulevard', 'atm', 'صراف بنك الإمارات دبي الوطني (بوليفارد المحمدية)', 'Emirates NBD ATM (Al Mohammadiyah Boulevard)', 24.421844, 39.635138, 'overture',
  ('صراف آلي داخل بوليفارد المحمدية.', 'An ATM inside Al Mohammadiyah Boulevard.'),
  ('سحب نقدي قريب مع مشوار العشاء.', 'Cash close by during an evening out.'),
  [OV(), SRC['url']('https://www.emiratesnbd.com.sa/en-sa/branches-atms', 'Emirates NBD KSA — branches & ATMs', ('official',))],
  aliases=['ATM', 'صراف'], tags=['near-uns', 'cash'], verificationStatus='partially-verified', **E)
place('atms-prince-abdulmajeed', 'atm', 'صرافات الأهلي والعربي (طريق الأمير عبدالمجيد)', 'SNB & Arab National Bank ATMs (Prince Abdulmajeed Rd)', 24.4454629, 39.6431085, 'osm',
  ('صرافان آليان متجاوران يعملان على مدار الساعة قرب مستشفى المدينة الوطني.', 'Two 24/7 ATMs side by side near Madina National Hospital.'),
  ('سحب نقدي على مدار الساعة قريب من السكن.', 'Round-the-clock cash close to UNS.'),
  [OSM(4805820921), OSM(4805827821)], aliases=['ATM', 'Alahli', 'SNB', 'Arab Bank', 'صراف'], tags=['near-uns', 'cash', '24h'],
  hours=('٢٤/٧ حسب OpenStreetMap.', '24/7 per OpenStreetMap.'), verificationStatus='partially-verified', **E)
place('nafi-station', 'fuel', 'محطة نافع', 'Nafi Fuel Station', 24.4402304, 39.6629621, 'osm',
  ('محطة وقود شرق سكن الأنس.', 'A fuel station east of UNS.'),
  ('لمن يستأجر سيارة: تعبئة قريبة قبل المشاوير.', 'For car renters: a nearby fill-up before day trips.'),
  [OSM(5139582941)], aliases=['Nafi', 'بنزين', 'petrol', 'gas station'], tags=['near-uns', 'car'], verificationStatus='needs-verification', **E)
place('darb-station-hijra-road', 'fuel', 'محطة درب (طريق الهجرة)', 'Darb Station (Al Hijra Road)', 24.439729, 39.616118, 'overture',
  ('محطة وقود من شبكة «درب» على طريق الهجرة قرب قباء.', 'A Darb network fuel station on Al Hijra Road near Quba.'),
  ('على الطريق نحو قباء ومكة.', 'On the way towards Quba and the Makkah road.'),
  [OV(), SRC['url']('https://darbstations.com.sa/', 'Darb Stations (official website)', ('official',))],
  aliases=['Darb', 'درب'], tags=['car'], verificationStatus='partially-verified', **E)
place('masjid-al-hikmah', 'mosque', 'مسجد الحكمة', 'Al-Hikmah Mosque', 24.4316735, 39.6350348, 'osm',
  ('من أقرب المساجد المسجلة في الخرائط إلى سكن الأنس.', 'One of the closest mapped mosques to UNS.'),
  ('لصلاة الجماعة في الحي.', 'For congregational prayers in the neighbourhood.'),
  [OSM(7997317704)], aliases=['Hikma mosque', 'مسجد'], tags=['near-uns', 'prayer'], verificationStatus='needs-verification', **E)
place('masjid-al-hidayah', 'mosque', 'مسجد الهداية', 'Al-Hidayah Mosque', 24.4338811, 39.6323621, 'osm',
  ('مسجد في حي العهن قريب من سكن الأنس.', 'A mosque in Al Ihn close to UNS.'),
  ('بديل قريب لصلاة الجماعة.', 'A nearby alternative for prayers.'),
  [OSM(3583287655)], aliases=['Hidaya mosque'], tags=['near-uns', 'prayer'], verificationStatus='needs-verification', **E)
place('masjid-al-sudais', 'mosque', 'مسجد السديس', 'Al-Sudais Mosque', 24.4269592, 39.6522711, 'osm',
  ('مسجد في حي الروابي شرق سكن الأنس.', 'A mosque in Ar Rawabi, east of UNS.'),
  ('مسجد قريب آخر لصلاة الجماعة.', 'Another nearby mosque for prayers.'),
  [OSM(5404931623)], aliases=['Sudais mosque'], tags=['near-uns', 'prayer'], verificationStatus='needs-verification', **E)
place('haramain-railway-madinah', 'transport', 'محطة قطار الحرمين السريع – المدينة المنورة', 'Haramain High-Speed Railway — Madinah Station', 24.474415, 39.702602, 'overture',
  ('محطة قطار الحرمين في مدينة المعرفة الاقتصادية، تربط المدينة بمكة وجدة ومطار الملك عبدالعزيز ومدينة الملك عبدالله الاقتصادية.', 'The Haramain railway station in Knowledge Economic City, linking Madinah with Makkah, Jeddah, King Abdulaziz Airport and KAEC.'),
  ('أسرع وأريح طريقة للتنقل بين المدينة ومكة وجدة؛ احجز مبكرًا في المواسم.', 'The fastest, most comfortable way between Madinah, Makkah and Jeddah; book early in peak seasons.'),
  [OV(), SRC['url']('https://sar.hhr.sa/', 'Haramain High Speed Railway (official booking site)', ('official',))],
  aliases=['HHR', 'Haramain train', 'قطار الحرمين', 'train station'], tags=['train', 'makkah', 'jeddah'], website='https://sar.hhr.sa/',
  reservation='required', reservationNote=('احجز التذاكر من الموقع أو التطبيق الرسمي.', 'Book tickets on the official website or app.'), verificationStatus='partially-verified', **E)
place('madinah-airport', 'transport', 'مطار الأمير محمد بن عبدالعزيز الدولي', 'Prince Mohammad bin Abdulaziz International Airport (MED)', 24.544692, 39.699455, 'overture',
  ('مطار المدينة المنورة الدولي شمال شرق المدينة.', 'Madinah’s international airport, northeast of the city.'),
  ('بوابة الوصول الرئيسية للمدينة؛ والحافلة رقم ٤٠٠ تربطه بالمسجد النبوي على مدار الساعة.', 'The main gateway to Madinah; bus route 400 links it to the Prophet’s Mosque around the clock.'),
  [OV(), SRC['url']('https://saudigazette.com.sa/article/660097/saudi-arabia/madinah-buses-announces-schedule-of-new-15-route-services', 'Saudi Gazette (30 Mar 2026) — Madinah Buses 15-route schedule', ('transport',))],
  aliases=['MED', 'Madinah airport', 'مطار المدينة'], tags=['airport', 'arrival'], verificationStatus='partially-verified', **E)
