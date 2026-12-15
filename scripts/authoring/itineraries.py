import json, os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'itineraries')
os.makedirs(OUT, exist_ok=True)
def B(ar,en): return {'ar':ar,'en':en}
def S(place,minutes,meal=None,ar=None,en=None):
    s={'place':place,'minutes':minutes}
    if meal: s['meal']=meal
    if ar: s['note']=B(ar,en)
    return s
def seg(period,stops,tr=None,rest=None):
    g={'period':period,'stops':stops}
    if tr: g['transport']=B(*tr)
    if rest: g['rest']=B(*rest)
    return g
def day(title,segs,intro=None):
    d={'title':B(*title),'segments':segs}
    if intro: d['intro']=B(*intro)
    return d
CAR=('بالسيارة أو تطبيق نقل؛ المسافة من سكن الأنس نحو ٥ كم بخط مستقيم، والوقت الفعلي يتبع الزحام وأوقات الصلاة.',
     'By car or ride-hailing app; about 5 km from UNS in a straight line. Actual time depends on traffic and prayer times.')
NEAR=('مسافة قصيرة بالسيارة من سكن الأنس.','A short drive from UNS.')
HARAM_WALK=('المعالم المحيطة بالمسجد النبوي متقاربة ويمكن التنقل بينها مشيًا.','The sites around the Prophet\'s Mosque are close together and can be walked between.')
PRAY=B('رتّب المواعيد حول أوقات الصلاة، وتحقق من أوقاتها اليومية من مصدر رسمي.','Plan around prayer times, and check the day\'s times from an official source.')
HOURS=B('مواعيد العمل في هذا البرنامج غير مدرجة عمدًا لأنها تتغير؛ تحقق منها قبل الذهاب.','Opening hours are deliberately not listed here because they change; confirm before you go.')
HEAT=B('في أشهر الصيف اجعل الزيارات الخارجية في الصباح الباكر أو بعد العصر، واحمل الماء.','In the summer months keep outdoor visits to early morning or late afternoon, and carry water.')
RAWDAH=B('زيارة الروضة الشريفة تتطلب حجز موعد عبر تطبيق نسك.','Visiting the Rawdah requires a booked slot through the Nusuk app.')

its=[]
its.append(dict(id='one-day-essentials',order=1,audience=['first-time','religious'],
 title=B('يوم واحد في المدينة','One day in Madinah'),
 summary=B('أهم ما يمكن رؤيته في يوم: المسجد النبوي وقباء ومعالم قريبة من الحرم، مع وقت للراحة.','The essentials in a single day: the Prophet\'s Mosque, Quba and nearby landmarks, with time to rest.'),
 days=[day(('يوم المعالم الرئيسة','The main landmarks'),[
   seg('dawn',[S('masjid-an-nabawi',120,ar='صلاة الفجر ثم السلام على النبي ﷺ وصاحبيه.',en='Fajr prayer, then greeting the Prophet ﷺ and his two companions.')],tr=CAR),
   seg('morning',[S('al-baqi',30,ar='الزيارة متاحة للرجال في أوقات محددة.',en='Visits are open to men at set times.'),S('prophets-mosque-architecture-exhibition',45)],tr=HARAM_WALK),
   seg('midday',[S('huda-turk',60,meal='lunch')],rest=('عد إلى السكن للراحة وقت الظهيرة.','Head back to UNS to rest through the midday heat.')),
   seg('afternoon',[S('quba-mosque',60,ar='الأقرب من المعالم الكبرى إلى سكن الأنس.',en='The closest major landmark to UNS.')],tr=NEAR),
   seg('evening',[S('mohammadiyah-boulevard',90,meal='dinner')],tr=NEAR),
 ])],
 tips=[PRAY,RAWDAH,HOURS]))
its.append(dict(id='two-days-classic',order=2,audience=['first-time','religious','history'],
 title=B('يومان في المدينة','Two days in Madinah'),
 summary=B('يوم للحرم ومحيطه، ويوم لقباء وأحد والمساجد التاريخية.','A day for the Haram and its surroundings, and a day for Quba, Uhud and the historic mosques.'),
 days=[
  day(('الحرم ومحيطه','The Haram and around it'),[
   seg('dawn',[S('masjid-an-nabawi',120)],tr=CAR),
   seg('morning',[S('al-baqi',30),S('saqifah-bani-saidah',20),S('masjid-al-ghamama',20)],tr=HARAM_WALK),
   seg('midday',[S('huda-turk',60,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('as-safiyyah-museum',75),S('hejaz-railway-museum',45)]),
   seg('evening',[S('masjid-an-nabawi',60,ar='صلاة المغرب أو العشاء.',en='Maghrib or Isha prayer.')]),
  ]),
  day(('قباء وأحد','Quba and Uhud'),[
   seg('morning',[S('quba-mosque',60),S('masjid-al-jumuah',20)],tr=NEAR),
   seg('midday',[S('mount-uhud',45),S('sayyid-al-shuhada-mosque',30),S('jabal-al-rumah',30)],tr=('بالسيارة؛ منطقة أحد شمال المدينة.','By car; the Uhud area is north of the city.')),
   seg('afternoon',[S('masjid-al-qiblatayn',30),S('seven-mosques',45)],rest=('خذ استراحة قصيرة قبل العصر.','Take a short break before Asr.')),
   seg('evening',[S('central-dates-market',60,ar='لشراء التمور هدايا.',en='For dates to take home.'),S('soul-specialty-coffee',45,meal='coffee')]),
  ]),
 ],tips=[PRAY,HEAT,HOURS]))
its.append(dict(id='three-days-complete',order=3,audience=['first-time','history','food'],
 title=B('ثلاثة أيام في المدينة','Three days in Madinah'),
 summary=B('برنامج متوازن: العبادة والتاريخ والمتاحف وتجربة الطعام والقهوة في المدينة.','A balanced plan: worship, history, museums, and Madinah\'s food and coffee.'),
 days=[
  day(('المسجد النبوي','The Prophet\'s Mosque'),[
   seg('dawn',[S('masjid-an-nabawi',120)],tr=CAR),
   seg('morning',[S('prophets-mosque-architecture-exhibition',45),S('holy-quran-exhibition',45)],tr=HARAM_WALK),
   seg('midday',[S('huda-turk',60,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('evening',[S('masjid-an-nabawi',60),S('saadeddin-pastry',30,meal='snack')]),
  ]),
  day(('قباء وأحد والمساجد التاريخية','Quba, Uhud and the historic mosques'),[
   seg('morning',[S('quba-mosque',60),S('salman-al-farsi-farm-and-faqir-well',30)],tr=NEAR),
   seg('midday',[S('mount-uhud',45),S('sayyid-al-shuhada-mosque',30),S('mama-ghanouj',75,meal='lunch')]),
   seg('afternoon',[S('masjid-al-qiblatayn',30),S('seven-mosques',45)]),
   seg('evening',[S('mohammadiyah-boulevard',90,meal='dinner')],tr=NEAR),
  ]),
  day(('المتاحف والأسواق','Museums and markets'),[
   seg('morning',[S('dar-al-madinah-museum',90),S('as-safiyyah-museum',75)]),
   seg('midday',[S('al-romansiah-salam',75,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('hejaz-railway-museum',45),S('central-dates-market',60)]),
   seg('evening',[S('raslania',60,meal='coffee')]),
  ]),
 ],tips=[PRAY,RAWDAH,HEAT,HOURS]))
its.append(dict(id='five-days-slow',order=4,audience=['first-time','relaxed','family'],
 title=B('خمسة أيام بإيقاع هادئ','Five unhurried days'),
 summary=B('خمسة أيام بأنشطة أقل في كل يوم، مع رحلة يوم إلى وادي الجن ووقت حر قرب السكن.','Five days with fewer stops per day, a day trip to Wadi Al-Jinn and free time near UNS.'),
 days=[
  day(('الوصول والمسجد النبوي','Arrival and the Prophet\'s Mosque'),[
   seg('afternoon',[S('masjid-an-nabawi',120)],tr=CAR),
   seg('evening',[S('huda-turk',60,meal='dinner')]),
  ],intro=('يوم خفيف بعد السفر.','A light day after travelling.')),
  day(('قباء والحي القريب','Quba and the nearby area'),[
   seg('morning',[S('quba-mosque',60),S('quba-market',45)],tr=NEAR),
   seg('afternoon',[S('salman-al-farsi-farm-and-faqir-well',30),S('lagom-cafe',45,meal='coffee')]),
   seg('evening',[S('king-fahd-park',60),S('mohammadiyah-boulevard',90,meal='dinner')]),
  ]),
  day(('أحد والتاريخ','Uhud and history'),[
   seg('morning',[S('mount-uhud',45),S('sayyid-al-shuhada-mosque',30),S('jabal-al-rumah',30)]),
   seg('midday',[S('mama-ghanouj',75,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('seven-mosques',45),S('masjid-al-qiblatayn',30)]),
  ]),
  day(('رحلة يوم إلى وادي الجن','Day trip to Wadi Al-Jinn'),[
   seg('afternoon',[S('wadi-al-jinn',150,ar='خارج المدينة؛ تحقق من الطريق والطقس قبل الخروج.',en='Outside the city; check the road and weather before setting out.')],tr=('بالسيارة؛ نحو ٤٠ كم بخط مستقيم شمال غرب السكن.','By car; about 40 km in a straight line north-west of UNS.')),
   seg('evening',[S('albaik-near-uns',45,meal='dinner')]),
  ]),
  day(('المتاحف والهدايا','Museums and gifts'),[
   seg('morning',[S('dar-al-madinah-museum',90),S('as-safiyyah-museum',75)]),
   seg('afternoon',[S('central-dates-market',60),S('arabian-oud-hezam',30)]),
   seg('evening',[S('masjid-an-nabawi',60)]),
  ]),
 ],tips=[PRAY,HEAT,B('وادي الجن رحلة بالسيارة خارج المدينة؛ لا تذهب في أوقات المطر أو السيول.','Wadi Al-Jinn is a drive outside the city; avoid it during rain or flash-flood warnings.'),HOURS]))
its.append(dict(id='first-time-visitor',order=5,audience=['first-time'],
 title=B('الزيارة الأولى','First-time visitor'),
 summary=B('أبسط طريق لتعرّف المدينة لأول مرة: الحرم، قباء، ومتحف يشرح تاريخها.','The simplest way to get to know Madinah: the Haram, Quba and a museum that explains its history.'),
 days=[day(('يوم التعارف','Getting oriented'),[
   seg('morning',[S('masjid-an-nabawi',90),S('prophets-mosque-architecture-exhibition',45)],tr=CAR),
   seg('midday',[S('huda-turk',60,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('quba-mosque',60),S('dar-al-madinah-museum',90)]),
   seg('evening',[S('mohammadiyah-boulevard',90,meal='dinner')],tr=NEAR),
 ])],tips=[RAWDAH,PRAY,B('اقرأ صفحة «دليل الزائر» لمعرفة النقل وآداب الزيارة.','Read the Visitor Essentials page for transport and visiting etiquette.')]))
its.append(dict(id='family-day',order=6,audience=['family'],
 title=B('يوم للعائلة','A family day'),
 summary=B('مزيج من المتاحف المناسبة للعائلة والحدائق ومكان مريح للعشاء.','Family-friendly museums, parks and an easy place for dinner.'),
 days=[day(('يوم عائلي','Family day'),[
   seg('morning',[S('quba-mosque',45),S('as-safiyyah-museum',90,ar='متحف وحديقة تناسب الأطفال.',en='A museum and garden that suit children.')]),
   seg('midday',[S('mama-ghanouj',75,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('king-fahd-park',75)],tr=NEAR),
   seg('evening',[S('anast-mohammadiyah',30,meal='snack'),S('mohammadiyah-boulevard',75,meal='dinner')]),
 ])],tips=[HEAT,HOURS,B('احمل ماءً وقبعات للأطفال في الأماكن المفتوحة.','Bring water and hats for children at outdoor sites.')]))
its.append(dict(id='religious-historical',order=7,audience=['religious','history'],
 title=B('المدينة الدينية والتاريخية','Religious and historical Madinah'),
 summary=B('المساجد والمواضع المرتبطة بالسيرة النبوية بترتيب جغرافي يقلل التنقل.','Mosques and sites linked to the Prophet\'s life, in a geographic order that cuts travel.'),
 days=[day(('مواضع السيرة','Sites of the Seerah'),[
   seg('morning',[S('quba-mosque',60),S('masjid-al-jumuah',20)],tr=NEAR),
   seg('midday',[S('masjid-an-nabawi',90),S('al-baqi',30),S('masjid-al-ghamama',20),S('saqifah-bani-saidah',20)],tr=CAR),
   seg('afternoon',[S('masjid-al-qiblatayn',30),S('seven-mosques',45)]),
   seg('evening',[S('sayyid-al-shuhada-mosque',30),S('mount-uhud',45)]),
 ])],tips=[PRAY,B('ما يُذكر في الدليل عن السيرة مأخوذ من مصادر منشورة؛ راجع المصادر في صفحة كل مكان.','Seerah notes in this guide come from published sources; see the sources on each place page.'),HEAT]))
its.append(dict(id='food-and-coffee',order=8,audience=['food'],
 title=B('الطعام والقهوة','Food and coffee'),
 summary=B('يوم يتبع المائدة: فطور، قهوة مختصة، غداء سعودي، وحلويات.','A day built around the table: breakfast, specialty coffee, a Saudi lunch and sweets.'),
 days=[day(('يوم المذاق','A day of flavours'),[
   seg('morning',[S('al-hatab-bakery-qaswa',30,meal='breakfast'),S('soul-specialty-coffee',45,meal='coffee')]),
   seg('midday',[S('al-romansiah-salam',75,meal='lunch')],rest=('راحة في السكن.','Rest at UNS.')),
   seg('afternoon',[S('raslania',60,meal='coffee'),S('central-dates-market',45)]),
   seg('evening',[S('kunafa-factory-mohammadiyah',30,meal='snack'),S('albaik-near-uns',45,meal='dinner')]),
 ])],tips=[HOURS,B('لا يقدّم الدليل تقييمات؛ الاختيار مبني على التنوع والقرب من السكن.','This guide does not give ratings; picks are based on variety and closeness to UNS.')]))
its.append(dict(id='relaxed-day',order=9,audience=['relaxed'],
 title=B('يوم هادئ','A relaxed day'),
 summary=B('يوم بلا عجلة قرب سكن الأنس: صلاة في قباء، قهوة، حديقة، وتمشية مسائية.','An unhurried day near UNS: prayer at Quba, coffee, a park and an evening stroll.'),
 days=[day(('على مهل','Slowly'),[
   seg('morning',[S('quba-mosque',60),S('rate-cafe',45,meal='coffee')],tr=NEAR),
   seg('midday',[S('lagom-cafe',60,meal='lunch')],rest=('قيلولة في السكن.','A nap at UNS.')),
   seg('afternoon',[S('salman-al-farsi-farm-and-faqir-well',30),S('king-fahd-park',60)]),
   seg('evening',[S('mohammadiyah-boulevard',90,meal='dinner')]),
 ])],tips=[B('كل محطات هذا اليوم ضمن نحو ٤ كم بخط مستقيم من السكن.','Every stop today is within about 4 km of UNS in a straight line.'),HOURS]))
its.append(dict(id='heritage-and-culture',order=10,audience=['history','culture'],
 title=B('التراث والثقافة','Heritage and culture'),
 summary=B('متاحف وعمارة وفنون: محطة الحجاز، دار المدينة، مركز المدينة للفنون ومجمع الملك فهد.','Museums, architecture and art: the Hejaz Railway, Dar Al Madinah, the Madinah Arts Center and the King Fahd Complex.'),
 days=[day(('يوم الثقافة','Culture day'),[
   seg('morning',[S('king-fahd-quran-complex',90,ar='الزيارات قد تتطلب ترتيبًا مسبقًا؛ تحقق قبل الذهاب.',en='Tours may need arranging in advance; check before going.')]),
   seg('midday',[S('dar-al-madinah-museum',90),S('coffee-address-king-abdullah',30,meal='coffee')]),
   seg('afternoon',[S('hejaz-railway-museum',45),S('as-safiyyah-museum',75)]),
   seg('evening',[S('madinah-arts-center',60),S('swiss-butter',75,meal='dinner')]),
 ])],tips=[HOURS,B('يمكن نقل أي محطة إلى «خطتي» وإعادة ترتيبها.','Any stop can be copied to My Plan and reordered.')]))
for it in its:
    json.dump(it, open(f"{OUT}/{it['id']}.json",'w'), ensure_ascii=False, indent=2)
print(len(its))
