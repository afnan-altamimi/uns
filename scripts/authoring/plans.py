"""The four visit plans (first visit, one day, three days, with family), approved list of 2026-12-19.

They replace the ten itineraries of v1-v3, which are kept, unbuilt, in
src/data/_archive/itineraries/ (and in scripts/authoring/itineraries.py).
"""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'itineraries')
os.makedirs(OUT, exist_ok=True)
def B(ar, en): return {'ar': ar, 'en': en}
def S(place, minutes, meal=None, ar=None, en=None):
    s = {'place': place, 'minutes': minutes}
    if meal: s['meal'] = meal
    if ar: s['note'] = B(ar, en)
    return s
def seg(period, stops, tr=None, rest=None):
    g = {'period': period, 'stops': stops}
    if tr: g['transport'] = B(*tr)
    if rest: g['rest'] = B(*rest)
    return g
def day(title, segs, intro=None):
    d = {'title': B(*title), 'segments': segs}
    if intro: d['intro'] = B(*intro)
    return d
CAR = ('بالسيارة أو تطبيق نقل؛ الوقت الفعلي يتبع الزحام وأوقات الصلاة.', 'By car or ride-hailing; actual time depends on traffic and prayer times.')
WALK = ('المحطات حول المسجد النبوي متقاربة ويمكن التنقل بينها مشيًا.', 'The stops around the Prophet\'s Mosque are close together and walkable.')
NEAR = ('قريب من سكن الأنس بالسيارة.', 'A short drive from UNS.')
REST = ('عد إلى السكن للراحة وقت الظهيرة.', 'Head back to UNS to rest through the midday heat.')
PRAY = B('رتّب المحطات حول أوقات الصلاة، وتحقق من أوقاتها اليومية من مصدر رسمي.', 'Plan the stops around prayer times, and check the day\'s times from an official source.')
RAWDAH = B('زيارة الروضة الشريفة تتطلب حجز موعد مجاني عبر تطبيق «نسك».', 'Visiting the Rawdah needs a free booked slot in the Nusuk app.')
HOURS = B('المواعيد تتغير؛ تأكد من مواعيد كل مكان قبل الذهاب.', 'Hours change; confirm each place\'s hours before you go.')
HEAT = B('في الصيف اجعل المحطات الخارجية في الصباح الباكر أو بعد العصر، واحمل الماء.', 'In summer keep outdoor stops to early morning or late afternoon, and carry water.')

plans = []
plans.append(dict(id='first-visit', order=1, audience=['first-time', 'pilgrims'],
  title=B('زيارتك الأولى', 'Your first visit'),
  summary=B('الأساسيات بهدوء: الحرم، ثم قباء وجادتها، ثم أول عشاء مديني.', 'The essentials at an easy pace: the Haram, then Quba and its walkway, then a first Madani dinner.'),
  days=[day(('الأساسيات في نصف يوم', 'The essentials in half a day'), [
    seg('morning', [S('masjid-an-nabawi', 120, ar='الصلاة ثم السلام على النبي ﷺ وصاحبيه.', en='Prayer, then greeting the Prophet ﷺ and his two companions.'), S('as-safiyyah-museum', 45)], tr=WALK),
    seg('afternoon', [S('quba-mosque', 40), S('quba-walkway', 45), S('maqsad-quba', 60, meal='coffee')], tr=NEAR),
    seg('evening', [S('al-hayy-mughaisilah', 90, meal='dinner')], tr=NEAR),
  ])], tips=[PRAY, RAWDAH, HOURS]))
plans.append(dict(id='one-day', order=2, audience=['first-time', 'pilgrims'],
  title=B('يوم واحد في المدينة', 'One day in Madinah'),
  summary=B('الحرم في الصباح، ومتحف في الظهيرة، وقباء في العصر، وأمسية في مزرعة المربد قرب الأنس.', 'The Haram in the morning, a museum at midday, Quba in the afternoon, and an evening at Al-Mirbad Farm near UNS.'),
  days=[day(('أهم ما في المدينة في يوم', 'The essentials in a day'), [
    seg('dawn', [S('masjid-an-nabawi', 120, ar='صلاة الفجر ثم السلام على النبي ﷺ وصاحبيه.', en='Fajr, then greeting the Prophet ﷺ and his two companions.')], tr=CAR),
    seg('morning', [S('as-safiyyah-museum', 60), S('dar-al-madinah-museum', 60)], tr=CAR),
    seg('midday', [S('museum-prophets-biography', 60)], rest=REST),
    seg('afternoon', [S('quba-mosque', 45), S('maqsad-quba', 60, meal='coffee')], tr=NEAR),
    seg('evening', [S('al-mirbad-farm', 120, meal='dinner')], tr=NEAR),
  ])], tips=[PRAY, RAWDAH, HOURS]))
plans.append(dict(id='three-days', order=3, audience=['first-time', 'history', 'food'],
  title=B('ثلاثة أيام في المدينة', 'Three days in Madinah'),
  summary=B('يوم للحرم وقباء، ويوم لأحد والقبلتين وواحة ميلاف، ويوم للحي والتمور وجبل عير.', 'A day for the Haram and Quba, a day for Uhud, Qiblatain and Milaf Oasis, and a day for Al-Hayy, dates and Jabal Ayr.'),
  days=[
    day(('الحرم وقباء', 'The Haram and Quba'), [
      seg('dawn', [S('masjid-an-nabawi', 120)], tr=CAR),
      seg('morning', [S('as-safiyyah-museum', 60)], tr=WALK),
      seg('midday', [S('museum-prophets-biography', 60)], rest=REST),
      seg('afternoon', [S('quba-mosque', 45), S('quba-walkway', 45), S('maqsad-quba', 60, meal='coffee')], tr=NEAR),
      seg('evening', [S('al-mirbad-farm', 120, meal='dinner')], tr=NEAR),
    ]),
    day(('أحد والقبلتين وميلاف', 'Uhud, Qiblatain and Milaf'), [
      seg('morning', [S('jabal-al-rumah', 40), S('uhud-viewpoint', 150, ar='اختياري: تجربة الصعود المنظّمة إلى القمة تحتاج حجزًا مسبقًا.', en='Optional: the organised summit climb needs booking in advance.')], tr=('بالسيارة؛ أحد شمال المدينة.', 'By car; Uhud is north of the city.')),
      seg('midday', [S('masjid-al-qiblatayn', 30), S('seven-mosques', 40)], rest=REST),
      seg('afternoon', [S('milaf-oasis', 90), S('hijrah-exhibition', 60)]),
      seg('evening', [S('social-farm', 120, meal='dinner')], tr=NEAR),
    ]),
    day(('الحي والتمور وجبل عير', 'Al-Hayy, dates and Jabal Ayr'), [
      seg('morning', [S('al-hayy-mughaisilah', 120, meal='breakfast', ar='فطور مديني ثم مشي في شارع الحي.', en='A Madani breakfast, then a walk along Al-Hayy Street.'), S('central-dates-market', 45, ar='لشراء العجوة والتمور هدايا.', en='For Ajwa and other dates to take home.')]),
      seg('midday', [S('dar-al-qalam', 60)], rest=REST),
      seg('afternoon', [S('jabal-ayr', 120, ar='قبيل المغرب للإطلالة؛ تحقق من طريقة الصعود قبل الذهاب.', en='Before Maghrib for the view; check how to get up before you go.')]),
      seg('evening', [S('al-mustazil-garden', 90)], tr=NEAR),
    ]),
  ], tips=[PRAY, RAWDAH, HEAT, HOURS]))
plans.append(dict(id='with-family', order=4, audience=['family'],
  title=B('يوم مع العائلة', 'A day with the family'),
  summary=B('متحف وحديقة، ثم جادة قباء، ثم أمسية بين الطيور والألعاب في المربد.', 'A museum and garden, then Quba Walkway, then an evening of birds and play at Al-Mirbad.'),
  days=[day(('يوم عائلي هادئ', 'An easy family day'), [
    seg('morning', [S('as-safiyyah-museum', 90, ar='متحف وحديقة وساحة طعام بجوار الحرم.', en='A museum, garden and food court next to the Haram.')], tr=CAR),
    seg('midday', [S('museum-prophets-biography', 45)], rest=REST),
    seg('afternoon', [S('quba-mosque', 40), S('quba-walkway', 45, ar='جزء قصير من الجادة؛ تتوفر عربات غولف ودراجات بحسب الزوار.', en='A short stretch of the walkway; visitors mention golf carts and bikes.')], tr=NEAR),
    seg('evening', [S('al-mirbad-farm', 120, meal='dinner', ar='محمية الطيور ومنطقة الألعاب والجسر المعلّق.', en='The bird sanctuary, play area and suspension bridge.')], tr=NEAR),
  ])], tips=[HEAT, HOURS, B('كل محطات هذا اليوم ضمن نحو ٦ كم بخط مستقيم من السكن.', 'Every stop today is within about 6 km of UNS in a straight line.')]))
for p in plans:
    with open(os.path.join(OUT, f"{p['id']}.json"), 'w', encoding='utf-8') as f:
        json.dump(p, f, ensure_ascii=False, indent=2); f.write('\n')
print('plans', len(plans))
