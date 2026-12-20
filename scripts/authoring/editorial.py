"""Editorial rewrite of the visitor-facing copy (owner brief, 2026-12-20).

The owner asked for natural, confident Arabic and an independent English edit, with no
research notes, source names, review counts or disclaimers in what visitors read.
Facts are unchanged: every line restates what the place's record (and its sources)
already established. Sources stay in each record's `sources` for the team.

E[id] keys: s summary, w why, sp special, va visitorAccess, bt bestTime, h hours,
rn reservationNote, d duration. A value of None removes the field; a missing key keeps it.
Each value is (ar, en).

apply() also strips "(per X)" / "(بحسب X)" style attributions from hours and notes
of every published place, so new records cannot reintroduce them.
"""
import glob, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
PLACES = os.path.join(ROOT, 'src', 'data', 'places')

E = {
# ---------------------------------------------------------------- Destinations
'al-hayy-mughaisilah': dict(
  s=('بين أزقة المغيسلة وبيوتها القديمة، وجهٌ آخر للمدينة: فطور ومقاهٍ ومطاعم في بيوت عادت إليها الحياة.',
     'In the lanes of old Al-Mughaisilah, another face of Madinah: breakfast, cafés and kitchens in houses brought back to life.'),
  w=('على بُعد خطوات جنوب غرب المسجد النبوي، رُمّمت بيوت مدينية قديمة بحجرها وخشبها، وصارت تستقبل الزائر بفطور مديني وقهوة وجلسة على سطح يطل على القباب. امشِ في شارع الحي على مهل، فالتفاصيل هنا هي الحكاية.',
     'Just south-west of the Prophet’s Mosque, old Madani houses have been restored stone by stone and now open their doors for breakfast, coffee and rooftop seats facing the domes. Walk the main lane slowly; the details are the point.'),
  va=('الدخول مفتوح بلا تذاكر.', 'Free to enter; no tickets.'),
  bt=('الصباح للفطور، والمساء للمشي.', 'Mornings for breakfast, evenings for a stroll.'),
),
'maqsad-quba': dict(
  s=('ساحة بجوار مسجد قباء، تجمع الشاي والقهوة والمحلات بعد الصلاة.', 'A square beside Quba Mosque for tea, coffee and browsing after prayer.'),
  w=('صلِّ في قباء، ثم اجلس مع كوب شاي والمآذن أمامك، وأكمل مشوارك إلى جادة قباء. مكان يجعل الزيارة أطول قليلًا وأهدأ كثيرًا.',
     'Pray at Quba, then sit with a glass of tea and the minarets in view before carrying on along Jaddat Quba. It makes the visit a little longer and a great deal calmer.'),
  bt=('بعد العصر، أو بعد المغرب.', 'After Asr, or after Maghrib.'),
),
'milaf-oasis': dict(
  s=('ساحات مفتوحة بين النخيل بجوار قباء، ومعرض الهجرة في قلبها.', 'Open squares among the palms beside Quba, with the Hijrah exhibition at their heart.'),
  w=('أحدث وجهات قباء: بوابة من جذوع النخل، وممرات تفضي إلى مقاهٍ ومتاجر محلية، ومعرض يروي رحلة الهجرة. اجمعها مع صلاة في مسجد قباء في أمسية واحدة.',
     'Quba’s newest gathering place: a gateway of palm trunks, paths leading to cafés and local shops, and an exhibition that retells the Hijrah. Pair it with prayer at Quba Mosque for a full evening.'),
  h=('مفتوحة على مدار الساعة', 'Open around the clock'),
),
'al-mirbad-farm': dict(
  s=('مساءٌ بين النخيل، وجلسات مفتوحة وقهوة على مهل، في قلب حي العهن.', 'An evening among the palms, open-air seats and unhurried coffee, in the heart of Al Ihn.'),
  w=('في حي سكن الأنس نفسه: مقاهٍ ومطاعم تحت النخيل، ومحمية طيور يطعمها الصغار، وجسر معلّق ومساحة لعب. أسهل أمسية أولى في المدينة، وأقربها إليك.',
     'In UNS’s own neighbourhood: cafés and restaurants under the palms, a bird sanctuary where children can feed the birds, a suspension bridge and a play area. The easiest first evening in Madinah, and the closest.'),
  va=('تدخل من طريق الهجرة أو طريق علي بن أبي طالب أو شارع قربان. الدخول مجاني، والجلسات والأنشطة مدفوعة.',
      'Enter from Al-Hijrah Road, Ali bin Abi Talib Road or Qurban Street. Entry is free; seating and activities are paid.'),
  bt=('المساء، وأجمله في الأشهر المعتدلة.', 'Evenings, loveliest in the milder months.'),
  h=('يوميًا من ٤ عصرًا حتى ١١ مساءً', 'Daily, 4–11 pm'),
),
'jabal-ayr': dict(
  s=('شاهد المدينة من زاوية مختلفة، حيث تمتد الإطلالة من قمة الجبل إلى أفقها البعيد.', 'See Madinah from another angle, the view running from the summit to the far horizon.'),
  w=('جبل الحدّ الجنوبي لحرم المدينة، ومن قمته تنبسط المدينة كلها أمامك. اصعد قبيل المغرب لتشهد الضوء يتبدّل على الحِرار، وفي القمة مقهى يكمل الجلسة.',
     'The mountain that marks the southern edge of Madinah’s sanctuary, with the whole city laid out below its summit. Go up just before Maghrib to watch the light change over the lava fields; a café at the top keeps you there a little longer.'),
  va=('الطريق إلى القمة ترابي شديد الانحدار، يحتاج سيارة دفع رباعي، أو صعودًا على القدمين.', 'The track to the top is steep and unpaved: take a 4×4, or walk up.'),
  bt=('الشروق، أو قبيل المغرب.', 'Sunrise, or just before Maghrib.'),
),
'uhud-viewpoint': dict(
  s=('صعود منظَّم إلى قمة أُحد، والمدينة كلها تحتك حتى المسجد النبوي.', 'A guided ride to the top of Uhud, with the whole city below you as far as the Prophet’s Mosque.'),
  w=('تبدأ من سفح الجبل الذي شهد الغزوة، وتصعد بمركبات مشتركة إلى قمة لا يبلغها أكثر الزوار. أوسع إطلالة على المدينة، وتجربة مختلفة تمامًا عن جبل الرماة في السفح.',
     'From the foot of the mountain that saw the battle, shared vehicles carry you to a summit most visitors never reach. The widest view of Madinah, and a world away from Archers’ Hill below.'),
  va=('الطريق ضيّق ومنحدر، والصعود بمركبات المنظّم.', 'The track is narrow and steep; the ascent is in the organiser’s vehicles.'),
  rn=('احجز تذكرة الصعود مسبقًا. الأطفال دون الرابعة مجانًا.', 'Book the ascent in advance. Children under four ride free.'),
),
'social-farm': dict(
  s=('عشاء في الهواء الطلق على سفح صخري، بجوار حديقة الملك فهد.', 'Dinner in the open air on a rocky hillside, beside King Fahd Park.'),
  w=('جلسات متدرجة على الصخر، وعدة مطاعم ومقاهٍ في مكان واحد. للأمسيات التي تريدها مختلفة، وعلى مسافة قصيرة من سكن الأنس.',
     'Terraced seating on the rock and several restaurants and cafés in one place. For the evenings you want to feel different, a short drive from UNS.'),
  rn=('يُفضَّل حجز الطاولة مسبقًا، وقد تُطلب رسوم للحجز.', 'Book a table ahead; a booking fee may apply.'),
  h=('مساءً حتى ساعات متأخرة', 'Evenings, until late'),
),
'as-safiyyah-museum': dict(
  s=('متحف وبستان جنوب المسجد النبوي، يروي قصة الخلق والأنبياء بالصوت والصورة.', 'A museum and garden south of the Prophet’s Mosque, telling the story of creation and the prophets in sound and light.'),
  w=('عمارة معاصرة على حافة الحرم، وعرض غامر يأخذك من بدء الخلق حتى البعثة، ثم بستان مظلل وجلسات ومطاعم. يصلح بين صلاتين، ويحبه الصغار.',
     'Contemporary architecture on the edge of the Haram, an immersive show that runs from creation to the Prophet’s mission, then a shaded garden with places to sit and eat. It fits neatly between two prayers, and children love it.'),
  h=('يوميًا ٧ص–١١:٣٠م، والجمعة ١م–١٢ منتصف الليل', 'Daily 7am–11:30pm; Fridays 1pm–midnight'),
),
'al-mustazil-garden': dict(
  s=('بستان نخيل غرب قباء، وفيه بئر عذق حيث استراح النبي ﷺ أول وصوله.', 'A palm garden west of Quba, with the Adhq Well where the Prophet ﷺ rested on arrival.'),
  w=('محطة من قصة الهجرة ما زالت حيّة: البئر بمائها، والنخيل حولها، وسور حجري يحيط بجلسات هادئة. عشرون دقيقة تكفي، وتبقى معك طويلًا.',
     'A chapter of the Hijrah still alive: the well with water in it, palms all around, a stone wall around quiet benches. Twenty minutes is enough, and it stays with you.'),
  h=('٦ ص – ١١ م', '6am–11pm'),
),
'quba-walkway': dict(
  s=('مشوار على مهل بين المقاهي والمتاجر، على الطريق الممتد من قباء نحو قلب المدينة.', 'An unhurried walk past cafés and shops, on the road from Quba towards the heart of the city.'),
  w=('نحو ثلاثة كيلومترات مظللة بين مسجد قباء والمسجد النبوي، على درب كان يسلكه النبي ﷺ. مقاعد وأكشاك ومقاهٍ على الطريق، ومن تعب يجد دراجة أو عربة.',
     'About three shaded kilometres between Quba Mosque and the Prophet’s Mosque, along a path the Prophet ﷺ used to walk. Benches, kiosks and cafés line the way, with bikes and carts for tired feet.'),
  sp=None,
  bt=('الصباح الباكر، أو بعد العصر.', 'Early morning, or after Asr.'),
),
'al-awsiyah-reserve': dict(
  s=('أول محمية طيور في المدينة: مئات الطيور بين النخيل، بجوار قباء.', 'Madinah’s first bird reserve: hundreds of birds among the palms, beside Quba.'),
  w=('ممرات ريفية بين أقفاص واسعة وأكثر من خمسة وعشرين نوعًا من الطيور. نزهة عصرية هادئة، والصغار أسعد من فيها.',
     'Country paths between wide aviaries and more than twenty-five species. A quiet afternoon outing, and the children will be the happiest in it.'),
),
'awali-al-madinah-farms': dict(
  s=('نخيل المدينة في أرضه: مزارع كثيفة وجداول ماء، على دقائق من الحرم.', 'Madinah’s palms on their own ground: thick groves and running water, minutes from the Haram.'),
  w=('هنا تُزرع التمور التي تشتهر بها المدينة. جلسات بين الجذوع والسواقي، وظل يبرّد العصرية، وفي الصيف رطبٌ على النخل.',
     'This is where the city’s famous dates are grown. Seats among the trunks and channels, shade that cools the afternoon, and in summer, fresh rutab on the palms.'),
  bt=('العصر، وفي الصيف موسم الرطب.', 'Late afternoon; in summer, the rutab season.'),
),
'al-matal-al-aziziyah': dict(
  s=('مرتفع غرب المدينة، تجلس فيه والأضواء تمتد تحتك.', 'High ground in the west of the city, where the lights spread out beneath you.'),
  w=('ساحات وجلسات مطلّة، ومسار للمشي والدراجات، ومقاهٍ ومطاعم في المكان نفسه. تعال بعد المغرب، حين تضيء المدينة كلها.',
     'Terraces and viewing seats, a walking and cycling track, and cafés and restaurants on site. Come after Maghrib, when the whole city lights up.'),
  h=('مفتوح على مدار الساعة، ولكل محل مواعيده', 'Open around the clock; venues keep their own hours'),
),
'king-fahd-park': dict(
  s=('من أوسع حدائق المدينة، جنوب قباء، وفيها مركز المدينة للفنون.', 'One of the city’s largest parks, south of Quba, home to the Madinah Arts Center.'),
  w=('مروج واسعة وممرات طويلة، وأمسيات تمتلئ بالعائلات. اجمعها مع معرض في مركز الفنون، وقهوة في «سول» القريب.',
     'Broad lawns, long paths and evenings full of families. Pair it with an exhibition at the Arts Center and a coffee at nearby Soul.'),
),
'prince-mohammed-park': dict(
  s=('حديقة واسعة في ظل أُحد، بنافورات ومروج ومقاهٍ.', 'A wide park in the shadow of Uhud, with fountains, lawns and cafés.'),
  w=('الجبل خلفك والماء أمامك، ومساحات لعب وأرانب وطيور يأنس بها الصغار. عصرية مجانية من أجمل ما في شمال المدينة.',
     'The mountain behind you, water in front, and play areas with rabbits and birds for the little ones. A free afternoon, and one of the loveliest in the north of the city.'),
),
'palm-oasis': dict(
  s=('مزرعة نخيل بروح ريفية داخل المدينة، وفيها مقهى «كيلة مدينية».', 'A palm farm with a country soul inside the city, home to Kaila Madiniya café.'),
  w=('ممرات ترابية وجذوع نخل وجلسات تحتها، من الصباح الباكر إلى ما بعد منتصف الليل. قهوتك هنا بين النخيل لا بين الجدران.',
     'Dirt paths, palm trunks and seats beneath them, from early morning until well past midnight. Your coffee here comes among palms, not walls.'),
  h=('٦:٣٠ ص – ١:٣٠ بعد منتصف الليل', '6:30am–1:30am'),
),
'wadi-al-jinn': dict(
  s=('وادٍ بين جبال بركانية شمال غرب المدينة، تبدو فيه السيارة وكأنها تصعد وحدها.', 'A valley among volcanic hills north-west of the city, where cars seem to roll uphill on their own.'),
  w=('على بعد نحو ثلاثين كيلومترًا، يخدع انحدار الطريق العين فتبدو السيارة صاعدة وهي نازلة. مشوار عصري ممتع، والجبال السوداء حوله تستحق الطريق وحدها.',
     'About thirty kilometres out, the slope of the road fools the eye, so a car rolling downhill seems to climb. A fun late-afternoon drive, with black volcanic hills that are worth the journey on their own.'),
  sp=None,
  va=('تحتاج سيارة، والخدمات في الطريق قليلة؛ خذ ماءً كافيًا.', 'You need a car, and services are few on the way; take plenty of water.'),
  bt=('العصر، في الأشهر المعتدلة.', 'Late afternoon, in the cooler months.'),
),
# ---------------------------------------------------------------- Landmarks
'masjid-an-nabawi': dict(
  s=('مسجد رسول الله ﷺ، وقلب المدينة، وفيه الروضة الشريفة.', 'The Mosque of the Prophet ﷺ, the heart of Madinah, and home of the Rawdah.'),
  w=('إليه يُشدّ الرحل، وفيه الصلاة والسلام على النبي ﷺ وصاحبيه. وحين تنفتح المظلات العملاقة فوق الساحات، تعرف أن للمكان جماله الذي لا يشبهه شيء.',
     'This is the journey’s end for most who come: prayer here, and greetings to the Prophet ﷺ and his two companions. And when the great umbrellas open over the courtyards, you see a beauty that belongs to no other place.'),
  va=('زيارة الروضة الشريفة بتصريح مجاني من تطبيق «نسك»، بمواعيد منفصلة للرجال والنساء.', 'A Rawdah visit needs a free permit in the Nusuk app, with separate times for men and women.'),
  bt=('بعد الفجر، أو بعد العشاء حين يخف الزحام.', 'After Fajr, or after Isha when the crowds ease.'),
),
'quba-mosque': dict(
  s=('أول مسجد بُني في الإسلام، وأقرب المعالم الكبرى إلى سكن الأنس.', 'The first mosque built in Islam, and the closest great landmark to UNS.'),
  w=('أسسه النبي ﷺ أول ما وصل إلى المدينة، ومن تطهّر في بيته ثم صلّى فيه كان له كأجر عمرة. اقتدِ به ﷺ وزره صباح السبت، ثم أكمل في ساحاته وجادته.',
     'Founded by the Prophet ﷺ when he first reached Madinah; whoever purifies himself at home and prays here earns the reward of an Umrah. Follow his custom with a Saturday-morning visit, then linger in the squares and along the walkway.'),
  bt=('صباح السبت، أو بين المغرب والعشاء.', 'Saturday morning, or between Maghrib and Isha.'),
),
'masjid-al-qiblatayn': dict(
  s=('المسجد الذي شهد تحويل القبلة من بيت المقدس إلى الكعبة.', 'The mosque where the direction of prayer turned from Jerusalem to the Kaaba.'),
  w=('لحظة فارقة في تاريخ الإسلام، في مسجد أبيض بقبتين وسكينة لا تجدها في زحام الحرم. وقفة قصيرة في طريقك شمالًا.',
     'A turning point in Islamic history, in a white twin-domed mosque with a stillness the busy Haram rarely allows. A short stop on your way north.'),
  sp=None,
),
'jabal-al-rumah': dict(
  s=('تلّ الرماة يوم أُحد، وأمامه ساحة الشهداء.', 'The archers’ hill at Uhud, facing the martyrs’ resting place.'),
  w=('صعود قصير يضع ساحة المعركة كلها أمامك، فتفهم في دقائق كيف تغيّر مجرى الغزوة حين ترك الرماة مواقعهم. وجبل أُحد شاهدٌ من خلفك.',
     'A short climb puts the whole battlefield before you, and in minutes you understand how the day turned when the archers left their posts. Mount Uhud stands witness behind.'),
),
'seven-mosques': dict(
  s=('مساجد صغيرة عند سفح جبل سلع، حيث حُفر الخندق.', 'Small mosques at the foot of Mount Sal’, where the Trench was dug.'),
  w=('في هذا الموضع أحاط المسلمون مدينتهم بالخندق، وما زالت المساجد الصغيرة شاهدة على المكان، وأشهرها مسجد الفتح. وبجوارها اليوم مسجد الخندق الكبير.',
     'Here the Muslims ringed their city with a trench, and the little mosques still mark the ground, Masjid al-Fath the best known among them. The great Al-Khandaq Mosque now stands beside them.'),
  sp=None,
),
# ---------------------------------------------------------------- Experiences
'dar-al-qalam': dict(
  s=('بيت الخط العربي قرب المسجد النبوي: مخطوطات نادرة وحروف تتحرك على الشاشات.', 'A house of Arabic calligraphy near the Prophet’s Mosque: rare manuscripts, and letters that move on screens.'),
  w=('من القصبة والحبر إلى العرض الرقمي، ترى الحرف العربي في أجمل حالاته. الدخول مجاني بحجز مسبق، وساعة هنا تبقى في الذاكرة.',
     'From reed pen and ink to digital display, the Arabic letter at its most beautiful. Entry is free with a booking, and an hour here stays with you.'),
  rn=('الدخول مجاني بتذكرة تُحجز مسبقًا.', 'Free entry with a ticket booked in advance.'),
  h=('٩ ص – ١٢ منتصف الليل', '9am–midnight'),
),
'dar-al-madinah-museum': dict(
  s=('متحف يحكي المدينة قبل أن تمشي فيها: بيوتها، ومسجدها، وأهلها.', 'A museum that tells you the city before you walk it: its houses, its mosque, its people.'),
  w=('مجسّمات دقيقة للمدينة القديمة وتوسعات المسجد النبوي عبر العصور، ومخطوطات وقطع من كسوة الكعبة. ابدأ به زيارتك، وسترى المدينة بعده بعين أخرى.',
     'Fine models of the old city and of the Prophet’s Mosque through the ages, with manuscripts and pieces of the Kaaba’s kiswah. Start your stay here and you will see the city differently.'),
  h=('١١ص–٦م، عدا الجمعة', '11am–6pm, closed Fridays'),
),
'madinah-arts-center': dict(
  s=('فن معاصر من المدينة والحجاز، داخل حديقة الملك فهد.', 'Contemporary art from Madinah and the Hijaz, inside King Fahd Park.'),
  w=('معارض تتجدد لفنانين من المدينة وما حولها، في مبنى أبيض تطل عليه الجبال. وجه آخر للمدينة، والدخول مجاني في الغالب.',
     'Changing shows by artists from Madinah and beyond, in a white building with mountains behind it. Another side of the city, usually free to enter.'),
  h=('٩ص–١٠م، مغلق يوم الأحد', '9am–10pm, closed Sundays'),
),
'dhat-nakhl-museum': dict(
  s=('متحف النخلة والتمر: قطع نادرة ومخطوطات ورسوم رحّالة في خمس قاعات.', 'A museum of the palm and the date: rare objects, manuscripts and travellers’ drawings across five halls.'),
  w=('أول متحف في المملكة يحكي قصة النخلة، الشجرة التي عاشت المدينة في ظلها قرونًا. زره قبل أن تشتري تمرك، وستختاره بعين أخرى.',
     'The Kingdom’s first museum devoted to the palm, the tree Madinah has lived beneath for centuries. Visit before you buy your dates and you will choose them differently.'),
  rn=('تُشترى التذكرة مسبقًا.', 'Buy your ticket in advance.'),
),
'museum-prophets-biography': dict(
  s=('السيرة النبوية في عروض تفاعلية، على بعد خطوات من المسجد النبوي.', 'The life of the Prophet ﷺ in interactive displays, steps from his mosque.'),
  w=('شاشات ومجسّمات تأخذك عبر محطات السيرة بطريقة بصرية واضحة. ساعة تناسب ما بين صلاتين، وتصلح للكبار والصغار.',
     'Screens and models walk you through the Prophet’s life with visual clarity. An hour that fits between two prayers, for adults and children alike.'),
  va=None,
),
'hijrah-exhibition': dict(
  s=('رحلة الهجرة في أربع عشرة محطة، داخل واحة ميلاف بجوار قباء.', 'The Hijrah in fourteen stations, inside Milaf Oasis beside Quba.'),
  w=('تمشي الطريق من مكة إلى المدينة محطةً بعد محطة، بأعمال فنية وتجربة واقع افتراضي، ثم تخرج إلى أول مسجد في الإسلام على بعد خطوات.',
     'Walk the road from Makkah to Madinah station by station, through artworks and a virtual-reality journey, then step out to the first mosque in Islam a few minutes away.'),
  h=('٩ ص – ٧ م', '9am–7pm'),
),
'tomah-madani-table': dict(
  s=('سفرة مدينية كاملة في طُعمة: سلطة ومشروب ورز بالدجاج وإدام وحلى.', 'A full Madani spread at To’mah: salad, a drink, chicken rice, a stew and dessert.'),
  w=('أطيب طريقة لتعرف أكل بيوت المدينة: جلسة واحدة تمر فيها على أطباقها، في غرفة تستعيد البيت المديني القديم.',
     'The best way to meet Madinah’s home cooking: one sitting that takes you through its dishes, in a room that recalls the old Madani house.'),
  rn=('تُحجز مسبقًا، وتبدأ من ٢٣٣٫١٠ ريال.', 'Book ahead; from SAR 233.10.'),
),
'city-sightseeing-madinah': dict(
  s=('حافلة مكشوفة تمر بأبرز معالم المدينة، تصعد وتنزل متى شئت.', 'An open-top bus past the city’s great landmarks; hop on and off as you like.'),
  w=('قباء وأُحد والقبلتين في يوم واحد دون سيارة، مع شرح صوتي بلغتك. مثالية لليوم الأول، حين تريد أن تعرف المدينة قبل أن تختار.',
     'Quba, Uhud and Al-Qiblatayn in a single day without a car, with commentary in your language. Ideal for a first day, before you choose where to linger.'),
  rn=('التذاكر والمسارات في الموقع الرسمي.', 'Tickets and routes on the official website.'),
),
# ---------------------------------------------------------------- Shopping
'central-dates-market': dict(
  s=('سوق الجملة الكبير، وفيه قسم واسع لتمور المدينة.', 'The big wholesale market, with a vast section for Madinah’s dates.'),
  w=('عجوة وصفاوي وعنبرة ومبروم وصقعي، بأسعار الجملة وبتذوّق قبل الشراء. هنا تشتري تمرك كما يشتريه أهل المدينة.',
     'Ajwa, Safawi, Anbara, Mabroom and Sukkari at wholesale prices, tasted before you buy. This is where Madinah buys its own dates.'),
  sp=('اطلب تغليفًا محكمًا إن كنت مسافرًا.', 'Ask for vacuum packing if you are flying.'),
  bt=('الصباح الباكر، لأفضل اختيار.', 'Early morning, for the best choice.'),
),
'suwaiqa-market': dict(
  s=('سوق للحِرف وصنعة الأسر المدينية، يحمل اسم أحد أقدم أسواق المدينة.', 'A market of crafts and home-made goods, named after one of the city’s oldest souqs.'),
  w=('هدايا صنعتها أيدٍ مدينية، في ممرات حجرية تستعيد السوق القديم. أجمل من التذكارات المستوردة حول الحرم، وأقرب إلى المدينة.',
     'Gifts made by Madinah hands, in stone passages that recall the old souq. Lovelier than the imported souvenirs near the Haram, and truer to the city.'),
),
'quba-market': dict(
  s=('سوق شعبي قرب ساحة قباء: عبايات ونحاسيات وهدايا بسيطة.', 'A traditional market near Quba Square: abayas, copperware and simple gifts.'),
  w=('بسطات ومحلات متلاصقة، ومساومة ودودة، ورائحة أكل الشارع. سوقٌ كما ينبغي أن يكون، وبأسعار معقولة.',
     'Stalls and shops shoulder to shoulder, friendly haggling and the smell of street food. A market as a market should be, at fair prices.'),
),
'tabbakha-market': dict(
  s=('سوق مسقوف لأكل المدينة الشعبي: هريس وشوربة حب ومنتو وكبدة.', 'A covered market of Madinah street food: harees, grain soup, mantu and liver.'),
  w=('أكثر من أربعين محلًا تحت سقف واحد، لكل منها طبقه وزبائنه. وفي رمضان تحيا قبل الإفطار وبعد التراويح.',
     'More than forty shops under one roof, each with its dish and its regulars. In Ramadan it comes alive before iftar and after taraweeh.'),
  h=('على مدار الساعة، ولكل محل مواعيده', 'Around the clock; each shop keeps its own hours'),
),
'al-rashid-mega-mall': dict(
  s=('من أكبر مراكز التسوق في المدينة، بنخيل تحت سقف زجاجي.', 'One of the city’s largest malls, with palms under a glass roof.'),
  w=('علامات عالمية ومطاعم ومساحة لعب للأطفال تحت سقف واحد. ملجأ مريح في الأيام الحارة، ومشوار عائلي بعد العشاء.',
     'International brands, restaurants and a children’s play area under one roof. A cool refuge on hot days, and an easy family outing after Isha.'),
),
'al-noor-mall': dict(
  s=('مركز تسوق كبير غرب المدينة: أزياء وإلكترونيات ومطاعم.', 'A large mall in the west of the city: fashion, electronics and a food court.'),
  w=('كل ما تحتاجه في مكان واحد، وبوليفارد العروبة في الجهة المقابلة لمن يريد أن يكمل الأمسية في الهواء الطلق.',
     'Everything you need under one roof, with Al-Urubah Boulevard across the road if you want to finish the evening outdoors.'),
),
'al-urubah-boulevard': dict(
  s=('بوليفارد مفتوح مقابل النور مول: مطاعم ومقاهٍ وواجهات خضراء.', 'An open-air boulevard opposite Al-Noor Mall: restaurants, cafés and green façades.'),
  w=('ساحة واسعة للمشي، وموائد ومقاهٍ على جانبيها. أمسية سهلة للعائلة، تجمع الأكل والقهوة والمشي في مكان واحد.',
     'A wide promenade with tables and cafés along both sides. An easy family evening of food, coffee and a stroll.'),
),
# ---------------------------------------------------------------- Restaurants
'zaman-jaddi': dict(
  s=('أكل المدينة التراثي بوصفات الجدّات، في جلسات تشبه البيت القديم.', 'Madinah’s heritage dishes from grandmothers’ recipes, in rooms like the old family home.'),
  w=('السليق المديني هنا هو ما يعود من أجله الناس. أطباق قديمة تُطبخ كما كانت، في مكان يذكّرك ببيت الجدّ.',
     'The Madani saleeg is what keeps people coming back. Old dishes cooked the old way, in a place that feels like your grandfather’s house.'),
  h=('يوميًا ٥ م – ٣ ص', 'Daily 5pm–3am'),
),
'tomah-mahzur': dict(
  s=('أكل بيوت المدينة: رز حجازي وكابلي ومنتو، في ديكور الزمن الجميل.', 'Madinah home cooking: Hijazi rice, kabli and mantu, in a room full of yesteryear.'),
  w=('الأطباق التي لا تجدها عادة إلا على سفرة البيت المديني، على بعد دقائق من سكن الأنس. اطلب اللحم الكابلي ورز الحمص، وخذ وقتك.',
     'The dishes you would normally only find at a Madani family table, a few minutes from UNS. Order the kabli lamb and the chickpea rice, and take your time.'),
  sp=None,
),
'shaib-sultana': dict(
  s=('فطور مديني شعبي: مطبق ومعصوب وفول وخبز سمسم حار.', 'A classic Madani breakfast: mutabbaq, maasoub, fuul and hot sesame bread.'),
  w=('أول اسم يخطر لأهل المدينة حين يُسأل عن الفطور الشعبي. هذا فرعه الكبير في سلطانة، بجلسات داخلية وخارجية وطاولات تتسع للجماعة.',
     'The first name Madinah gives when you ask about a traditional breakfast. This is its big Sultana branch, with indoor and outdoor seating and tables for a crowd.'),
  sp=None,
  bt=('بعد الفجر حتى الضحى؛ ويزدحم صباح الجمعة والسبت.', 'From after Fajr to mid-morning; busiest on Friday and Saturday mornings.'),
  h=('٥:٥٠ ص–١٢ ظ، ثم ٦:١٠ م–١٢ ل', '5:50am–noon, then 6:10pm–midnight'),
),
'rif-abu-asid': dict(
  s=('فطور مديني شعبي في جلسات ريفية بين المزارع، قريبًا من سكن الأنس.', 'A traditional Madani breakfast in farm-side seating, close to UNS.'),
  w=('أطباق الفطور الشعبي، وجلسة بين الخضرة على مسافة قصيرة من بابك. بداية يوم مدينية بامتياز.',
     'Traditional breakfast dishes, and a seat among the greenery a short drive from your door. A thoroughly Madani way to start the day.'),
),
'dar-basma': dict(
  s=('مطبخ الأحساء بلمسة معاصرة، داخل بيوت المغيسلة المرممة.', 'The cooking of Al-Ahsa with a modern touch, inside the restored houses of Al-Mughaisilah.'),
  w=('أقواس حجرية وزليج، ونوافذ تطل على الحي، وأطباق أحسائية مطبوخة بعناية. غداء جميل بعد جولة في الحي.',
     'Stone arches, patterned tiles, windows onto the quarter, and Al-Ahsa dishes cooked with care. A lovely lunch after a walk through Al-Hayy.'),
),
'mandi-bakran': dict(
  s=('مندي قرب قباء، لحمه وأرزه كما يحبه أهل المدينة.', 'Mandi near Quba, the lamb and rice the way Madinah likes them.'),
  w=('العنوان الذي تقصده العائلات للغداء الجماعي والعزائم. صحن مندي كريم، ولا شيء أكثر من ذلك.',
     'Where families go for big lunches and gatherings. A generous plate of mandi, and nothing more needed.'),
),
'al-rusafa-safiyyah': dict(
  s=('مشويات شرقية في بستان الصافية، على بعد خطوات من الحرم.', 'Arabic grills in As-Safiyyah Park, a few steps from the Haram.'),
  w=('غداء أو عشاء بين أشجار البستان بعد زيارة المتحف، بجلسات داخلية وخارجية وركن للعائلات.',
     'Lunch or dinner under the garden’s trees after the museum, with indoor and outdoor tables and a family section.'),
  h=('١ ظ – ١٢ منتصف الليل', '1pm–midnight'),
),
'into-sushi': dict(
  s=('سوشي في بيت مديني قديم، داخل مشروع الحي بالمغيسلة.', 'Sushi in an old Madani house, in Al-Hayy at Al-Mughaisilah.'),
  w=('بدأ عربة طعام وصار عنوان السوشي في المدينة. والمفارقة أجمل ما فيه: مطبخ ياباني بين جدران حجرية مدينية.',
     'It began as a food truck and became the city’s sushi address. The contrast is the charm: a Japanese kitchen between Madani stone walls.'),
  rn=('الحجز عبر واتساب المطعم.', 'Book through the restaurant’s WhatsApp.'),
),
'ulus-turkish': dict(
  s=('مطبخ تركي قرب القبلتين: لحم بعجين وبيدا ومشاوي، من الفطور حتى آخر الليل.', 'Turkish cooking near Al-Qiblatayn: lahmacun, pide and grills, from breakfast till late.'),
  w=('اللحم بعجين يخرج من الفرن رقيقًا مقرمشًا، والبيدا بالجبن واللحم تستحق الطريق. واجلس على السطح إن استطعت.',
     'Lahmacun comes out of the oven thin and crisp, and the cheese-and-meat pide is worth the trip. Take the rooftop if you can.'),
  h=('٦:٣٠ ص – ٢ ص', '6:30am–2am'),
),
'mild': dict(
  s=('فطور وغداء بتقديم أنيق: شكشوكة وفلافل وفوكاتشيا، من السابعة صباحًا.', 'Breakfast and lunch, beautifully plated: shakshuka, falafel and focaccia, from 7am.'),
  w=('تصميم هادئ، وصحون مرتبة بعناية، وعلى مسافة قصيرة من سكن الأنس. صباح هادئ قبل يوم طويل.',
     'A calm room, carefully plated food, and a short drive from UNS. A quiet morning before a long day.'),
),
'memaz': dict(
  s=('عشاء راقٍ على بعد كيلومتر من السكن: ترفل وكباب خشخاش وغرف عائلية خاصة.', 'Fine dining a kilometre from UNS: truffle, khashkhash kebab and private family rooms.'),
  w=('أقرب مطعم راقٍ إلى سكن الأنس، لعشاء مناسبة أو ضيف تكرمه. ابدأ ببيتزا الترفل، ولا تفوّت كباب الخشخاش.',
     'The nearest fine-dining room to UNS, for an occasion or a guest you want to honour. Start with the truffle pizza, and don’t miss the khashkhash kebab.'),
  sp=None,
  bt=('العشاء؛ واحجز في نهاية الأسبوع.', 'Dinner; book at weekends.'),
),
'else-mahzur': dict(
  s=('مطبخ عالمي وحلويات فرنسية على طريق الملك عبدالله، حتى الثانية فجرًا.', 'An international menu and French pastries on King Abdullah Road, open until 2am.'),
  w=('كتف خروف مطهو ببطء حتى يذوب، وريزوتو بالزعفران، وإضاءة خافتة تناسب عشاءً ثنائيًا أو عائليًا. وإن فاتك العشاء، فالحلى والقهوة بعده.',
     'Lamb shoulder braised until it falls apart, saffron risotto, and soft lighting for dinner for two or with family. Missed dinner? Come later for dessert and coffee.'),
  sp=None,
  h=('يوميًا ١٢ ظ – ٢ ص', 'Daily, noon–2am'),
),
'pino-mahzur': dict(
  s=('إيطالي قريب من السكن: باستا طازجة، وريغاتوني الترفل الأسود.', 'Italian close to UNS: fresh pasta, and the black truffle rigatoni.'),
  w=('الريغاتوني بالترفل الأسود هو الطبق الذي يُعرف به، والبيتزا بجبن الماعز رفيقته. جلسة دافئة للعائلة والأصدقاء، على بعد دقائق من سكن الأنس.',
     'The black truffle rigatoni is the dish it is known for, with goat’s-cheese pizza close behind. A warm room for family and friends, minutes from UNS.'),
  sp=None,
  bt=('الغداء المتأخر أو العشاء.', 'Late lunch or dinner.'),
),
'redston': dict(
  s=('ستيك فاخر وملحمة داخل المطعم: واغيو وتوماهوك وأضلاع غنم.', 'Premium steak with its own butcher’s counter: wagyu, tomahawk and lamb ribs.'),
  w=('تختار قطعتك بنفسك من الملحمة، وتصلك كما تحب. عنوان الستيك الأول في المدينة، لمناسبة أو ضيف تكرمه.',
     'Choose your own cut at the counter and have it cooked as you like. Madinah’s first address for steak, for an occasion or a guest you want to honour.'),
  sp=None,
  bt=('العشاء.', 'Dinner.'),
),
'swiss-butter': dict(
  s=('ستيك بصلصة الزبدة السويسرية، وقائمة قصيرة لا تخطئ.', 'Steak in Swiss butter sauce, from a short menu that doesn’t miss.'),
  w=('فيليه أو دجاج أو سلمون بالصلصة نفسها، مع السلطة والخبز. واترك مكانًا للفوندان، فهو نصف الحكاية.',
     'Fillet, chicken or salmon in the same signature sauce, with salad and bread. Save room for the fondant; it is half the story.'),
  sp=('في العروبة مول، والطبق الرئيسي يكفي اثنين غالبًا.', 'In Al Oroba Mall; one main often feeds two.'),
  h=('يوميًا ١٢ ظ – ١ ص', 'Daily, noon–1am'),
),
'woktime': dict(
  s=('مطبخ آسيوي على ممشى الهجرة، وتبنياكي يُطهى أمامك على الطاولة.', 'Asian cooking on the Hijrah Walkway, with teppanyaki cooked at your table.'),
  w=('صيني وياباني وهندي في قائمة واحدة، وعرض الطاهي على الصاج الساخن يسعد الصغار قبل الكبار. اختيار موفق حين تريد استراحة من المطبخ العربي.',
     'Chinese, Japanese and Indian on one menu, and the chef’s show on the hot plate delights children before anyone else. A good call when you want a break from Arabic food.'),
  sp=None,
  h=('يوميًا ١ م – ١ ص', 'Daily, 1pm–1am'),
),
'noodon': dict(
  s=('رامن ونودلز آسيوية في حي الفتح.', 'Ramen and Asian noodles in Al Fath.'),
  w=('وعاء رامن ساخن لمن اشتاق إلى مطبخ آسيا، في مكان صغير متخصص.',
     'A hot bowl of ramen for when you miss the flavours of Asia, in a small place devoted to noodles.'),
),
'chopper': dict(
  s=('لحوم مدخّنة وبرغر على ممشى الهجرة: بريسكت وأضلاع تكساس.', 'Smoked meats and burgers on the Hijrah Walkway: brisket and Texas ribs.'),
  w=('بريسكت مدخن ببطء، وبرغر أنغوس مزدوج، وبطاطس سميكة. وجبة دسمة بأسعار معقولة، وجلسات للعائلات.',
     'Slow-smoked brisket, a double Angus burger and thick-cut fries. A hearty meal at a fair price, with family seating.'),
  sp=None,
  bt=('قبل المغرب، لتسبق الزحام.', 'Before Maghrib, ahead of the crowd.'),
),
'mahmood-kebab': dict(
  s=('مطبخ أوزبكي من طشقند في مجمع الصافية: بلوف وسمسة ومشويات.', 'Uzbek cooking from Tashkent in the As-Safiyyah complex: plov, samsa and grills.'),
  w=('مطبخ نادر في المدينة، والبلوف هنا يُطهى كما في طشقند. اجمعه مع متحف الصافية في مشوار واحد قرب الحرم.',
     'A cuisine you rarely meet in Madinah, with plov cooked as it is in Tashkent. Pair it with the As-Safiyyah Museum for one outing near the Haram.'),
  sp=('في الطابق الرابع من مجمع الصافية.', 'On the fourth floor of the As-Safiyyah complex.'),
  bt=('الغداء أو العشاء بعد زيارة الصافية.', 'Lunch or dinner after As-Safiyyah.'),
),
'chef-burak': dict(
  s=('أول فرع للشيف التركي بوراك في المملكة: كباب أضنة وريش وكنافة بالقشطة.', 'Turkish chef Burak’s first Saudi branch: Adana kebab, lamb chops and kunefe with cream.'),
  w=('ريش غنم مشوية بإتقان، وكنافة بالقشطة، وشاي تركي وفاكهة ضيافةً من البيت. ثم امشِ على ممشى الهجرة.',
     'Lamb chops grilled just so, kunefe with cream, and Turkish tea and fruit on the house. Then walk it off on the Hijrah Walkway.'),
  sp=('صالة واسعة على الممشى، وفيها غرفة ألعاب للأطفال.', 'A large dining room on the walkway, with a children’s playroom.'),
  bt=('العشاء، ثم مشي على ممشى الهجرة.', 'Dinner, then a walk along the Hijrah Walkway.'),
),
# ---------------------------------------------------------------- Coffee & sweets
'coffematics': dict(
  s=('قهوة مختصة قرب الجامعة الإسلامية: آيس دريب وكورتادو وبراونيز.', 'Specialty coffee near the Islamic University: ice drip, cortado and brownies.'),
  w=('قائمة واسعة من القهوة التركية إلى الماتشا، وفريق يعرف ما يقدّمه. وله فرع قرب قباء إن كنت في الطريق.',
     'A wide menu, from Turkish coffee to matcha, and baristas who know their craft. There is a branch near Quba if you are passing.'),
),
'tols-coffee': dict(
  s=('مقهى صغير لمحبي القهوة المقطّرة والإسبريسو.', 'A small café for lovers of filter coffee and espresso.'),
  w=('مكان بلا ضجيج، يقصده من يأتي من أجل الفنجان نفسه.',
     'A quiet room for people who come for the cup itself.'),
),
'bloom-roastery': dict(
  s=('محمصة ومقهى في سلطانة، تحمّص حبوبها بنفسها.', 'A roastery-café in Sultana that roasts its own beans.'),
  w=('قهوة طازجة من المحمصة إلى الفنجان، وأكياس بنّ تصلح هدية لمن ينتظرك في البيت.',
     'Coffee fresh from roaster to cup, and bags of beans that make a good gift for whoever is waiting at home.'),
),
'namq-cafe': dict(
  s=('مقهى دافئ في سلطانة: قهوة سعودية وفلات وايت ومعجنات طازجة.', 'A cosy café in Sultana: Saudi coffee, flat whites and fresh pastries.'),
  w=('يفتح على مدار الساعة، فهو صديق ما بعد العشاء وما قبل الفجر. جرّب الكورتادو بالباشن فروت.',
     'Open around the clock, it is a friend after Isha and before Fajr. Try the passion-fruit cortado.'),
  h=('على مدار الساعة', 'Open 24 hours'),
),
'kiffa-quba': dict(
  s=('فرع كِفّة على طريق قباء، بنوافذ واسعة وقهوة يثق بها أهل المدينة.', 'Kiffa on Quba Road: wide windows and coffee Madinah trusts.'),
  w=('على الطريق بين سكن الأنس وقباء، فهو محطة طبيعية قبل الزيارة. سبانش لاتيه بارد، وتشيز كيك التمر معه.',
     'On the road between UNS and Quba, it is a natural stop before your visit. An iced Spanish latte, with date cheesecake on the side.'),
  sp=None,
),
'8oz-coffee': dict(
  s=('مقهى واسع معروف بلاتيه الفستق وكيكة الحليب بالزعفران.', 'A roomy café known for its pistachio latte and saffron milk cake.'),
  w=('جلسات رحبة للمجموعات، وحلى يُقصد لذاته: كيكة العسل، وبابكا الشوكولاتة.',
     'Generous seating for groups, and desserts worth the trip on their own: honey cake and chocolate babka.'),
),
'44x-specialty-coffee': dict(
  s=('قهوة مختصة وفطور وحلى، بجلسات داخلية وخارجية.', 'Specialty coffee, breakfast and desserts, indoors and out.'),
  w=('من أحب المقاهي إلى أهل المدينة. الفرنش توست بالكراميل هو ما يُطلب هنا، وحلى «جوي» بعده.',
     'One of Madinah’s best-loved cafés. The caramel French toast is the order, with the “Joy” dessert to follow.'),
),
'36ml-coffee': dict(
  s=('مقهى صغير بقهوة مضبوطة: V60 وسبانش لاتيه بارد وتيراميسو.', 'A small café with precise coffee: V60, iced Spanish latte and tiramisu.'),
  w=('تأتي من أجل الفنجان لا الجلسة. كثيرون يأخذون قهوتهم ويمضون، وهذا أبلغ ما يقال عنه.',
     'You come for the cup, not the seat. Many take their coffee and go, which says it all.'),
  sp=None,
),
'jiran-cafe': dict(
  s=('قهوة مختصة في شارع سكني هادئ، بطابقين وجلسات خارجية.', 'Specialty coffee on a quiet residential street, over two floors with seats outside.'),
  w=('بعيدًا عن الطرق الرئيسية، يشبه اسمه: مقهى الجيران الذي تمر به كل يوم.',
     'Away from the main roads, it lives up to its name: the neighbourhood café you drop into every day.'),
),
'soul-specialty-coffee': dict(
  s=('مقهى مضيء بجوار حديقة الملك فهد: قهوة سعودية وV60 ودونات الزعتر بالشوكولاتة.', 'A light-filled café by King Fahd Park: Saudi coffee, V60 and a thyme-chocolate doughnut.'),
  w=('يجمع الدلّة والمقطّرة في مكان واحد، وعلى مسافة قصيرة من سكن الأنس. محطة مثالية قبل نزهة في الحديقة.',
     'The dallah and the pour-over under one roof, a short drive from UNS. A perfect stop before a walk in the park.'),
),
'tyam-cafe': dict(
  s=('مقهى مختص في الخالدية، مفتوح على مدار الساعة، بحلى مقدّم بعناية.', 'A specialty café in Al Khalidiyah, open around the clock, with beautifully presented desserts.'),
  w=('حين تتأخر الأمسية أو يسبق موعدك الفجر، تجد بابه مفتوحًا وقهوته حاضرة.',
     'When the evening runs late or your day starts before dawn, its door is open and the coffee is ready.'),
  h=('على مدار الساعة', 'Open 24 hours'),
),
'asif-cafe': dict(
  s=('مقهى مختص قرب السكن، مشهور بالتشيز كيك وكيكة التمر.', 'A specialty café near UNS, famous for its cheesecake and date cake.'),
  w=('تشيز كيك يقول عنه أهل المدينة إنه الأطيب عندهم، في مكان هادئ يناسب جلسة قهوة طويلة.',
     'A cheesecake many in Madinah call the city’s best, in a calm room made for a long coffee.'),
  sp=None,
  h=('على مدار الساعة', 'Open 24 hours'),
),
'kaboun': dict(
  s=('فطور جميل التفاصيل من الفجر: برشيتا البيض وكرواسون الحلوم وكرك.', 'A pretty breakfast from dawn: egg bruschetta, halloumi croissant and karak.'),
  w=('يفتح مع الفجر، وكل صحن فيه مرتّب كأنه لصورة. صباح هادئ مع الصديقات، أو بداية مبكرة ليوم طويل.',
     'It opens at dawn, and every plate looks set for a photograph. A calm morning with friends, or an early start to a long day.'),
  sp=None,
  h=('يوميًا ٥ ص – ٧ م', 'Daily, 5am–7pm'),
),
'raslania': dict(
  s=('قهوة بنكهات سعودية: لاتيه الكليجا وقهوة الهيل مع التمر.', 'Coffee with Saudi flavours: kleija latte and cardamom coffee with dates.'),
  w=('مقهى يحتفي بالمحلي في كل شيء، من الفنجان إلى الجلسة الخارجية. ويبيع دلالًا وفناجين أنيقة تصلح هدية.',
     'A café that celebrates the local in everything, from the cup to the terrace. It also sells handsome dallahs and cups that make lovely gifts.'),
  h=('على مدار الساعة', 'Open 24 hours'),
),
'taqmira': dict(
  s=('مقهى ومخبز مديني في الحي بالمغيسلة: فطور ونواشف وقهوة.', 'A Madani café and bakery in Al-Hayy: breakfast, nawashif and coffee.'),
  w=('من أول البيوت التي عادت إليها الحياة في المغيسلة، بحجرها القديم وخبزها الطازج. احجز إن استطعت، فالصباح هنا مطلوب.',
     'One of the first houses in Al-Mughaisilah to come back to life, with its old stone and fresh bread. Book if you can; mornings here are in demand.'),
),
'etruh-cafe': dict(
  s=('مقهى مسائي بطابع تراثي: قهوة تركية وشاي مغربي وتشيز كيك التمر.', 'An evening café with a heritage feel: Turkish coffee, Moroccan tea and date cheesecake.'),
  w=('لمن يريد شايًا وحديثًا أكثر من القهوة المختصة. جلسة دافئة بعد المغرب، وتشيز كيك التمر ختامها.',
     'For when you want tea and conversation more than specialty coffee. A warm seat after Maghrib, finished with date cheesecake.'),
  sp=None,
  h=('يوميًا ٥ م – ٢ ص', 'Daily, 5pm–2am'),
),
'kaila-madiniya': dict(
  s=('قهوة بين النخيل داخل مزرعة واحة النخيل.', 'Coffee among the palms, inside the Palm Oasis farm.'),
  w=('جلسة في مزرعة داخل المدينة، تبدأ مع الفجر وتمتد إلى آخر الليل. قهوة مختصة وحلى، والنخل من حولك.',
     'A seat on a farm inside the city, from dawn until deep into the night. Specialty coffee and sweets, with palms all around.'),
  h=('٥ ص – ١ ظ، ثم ٦ م – ٤ ص', '5am–1pm, then 6pm–4am'),
),
'doumnat-al-wadi': dict(
  s=('فرع «ضومنة» في الوادي، بجلسات خارجية وقهوة مختصة.', 'Dhomnah’s Al-Wadi branch, with outdoor seating and specialty coffee.'),
  w=('فرع هادئ يميل إلى الهواء الطلق، على مسافة قصيرة من سكن الأنس.', 'A calm branch that leans outdoors, a short drive from UNS.'),
),
'saweeg': dict(
  s=('حلى مديني يعيد تقديم التلبينة: آيس كريم، وساخنة، وباردة.', 'A Madani dessert shop that reinvents talbina: as ice cream, hot or chilled.'),
  w=('التلبينة طبق مديني عريق، وهنا تأخذ شكلًا جديدًا لا تجده في مكان آخر. محطة حلوة بعد المغرب في قباء.',
     'Talbina is an old Madani dish, and here it takes forms you will find nowhere else. A sweet stop after Maghrib at Quba.'),
  sp=None,
  bt=('بعد العصر أو المغرب.', 'After Asr or Maghrib.'),
),
'ecleel-cafe': dict(
  s=('مقهى ومخبز كيك خلف النور مول، مشهور بتشيز كيك الفستق بالورد.', 'A café and cake shop behind Al Noor Mall, known for its pistachio-rose cheesecake.'),
  w=('حلى جميل مع قهوتك، أو كيكة لمناسبة صغيرة تأخذها معك.', 'A beautiful dessert with your coffee, or a cake to take home for a small celebration.'),
  h=('٨:٣٠ ص – ١٢ منتصف الليل، والجمعة من ٣:٣٠ م', '8:30am–midnight; Fridays from 3:30pm'),
),
'waten-bakery': dict(
  s=('مخبز معجنات في الخالدية: فطيرة الفيتا ودنش الفراولة وبريوش طري.', 'A pastry bakery in Al Khalidiyah: feta pie, strawberry danish and soft brioche.'),
  w=('معجنات خفيفة غير دسمة، لفطور سريع أو زاد للطريق.', 'Light, never greasy pastries, for a quick breakfast or something for the road.'),
  h=('٧ ص – ١١ م، والخميس حتى ١٢ ل، والجمعة ٧–١١ ص ثم ١ م–١٢ ل', '7am–11pm; Thursday until midnight; Friday 7–11am, then 1pm–midnight'),
),
# ---------------------------------------------------------------- Map-only places (visible on the map)
'al-baqi': dict(va=('تُفتح للرجال في أوقات محددة، غالبًا بعد الفجر وبعد العصر، وتزور النساء من خارج السور.', 'Men may enter at set times, usually after Fajr and after Asr; women visit from outside the wall.')),
'atms-prince-abdulmajeed': dict(h=('على مدار الساعة', 'Open 24 hours')),
'ghars-well': dict(va=('الدخول مجاني.', 'Free to enter.')),
'hejaz-railway-museum': dict(h=None, va=('المتحف مغلق للتجديد، ويبقى فناؤه الخارجي بعرباته القديمة والمسجد المجاور مفتوحين.', 'The museum is closed for renovation; its outdoor yard with old carriages and the neighbouring mosque stay open.')),
'madinah-heritage-quarter': dict(va=None),
'maknoon-cafe': dict(w=('مقهى هادئ بقهوة متقنة، وأسعاره أعلى قليلًا من غيره.', 'A calm café with carefully made coffee, priced a little above the rest.')),
'reef-al-bustan': dict(h=('من العصر حتى بعد منتصف الليل', 'From late afternoon until after midnight')),
'sea-spice': dict(w=('بديل شهي للبرياني المعتاد قرب الحرم.', 'A flavourful alternative to the usual biryani near the Haram.')),
'steak-house-alnoor': dict(w=('افتُتح في ٢٠٢٥ وسرعان ما صار من عناوين الستيك في المدينة؛ ستيك متقن دون رسمية.', 'Opened in 2025 and soon one of the city’s steak addresses: a well-cooked steak without the formality.')),
'the-view-sultana': dict(w=('الإطلالة والمساحة أجمل ما فيه، وأسعاره مرتفعة نسبيًا.', 'The view and the space are its gifts; prices run high.')),
}

# Attributions that must never reach visitors, wherever they appear in a text field.
_ATTR = [
    re.compile(r'\s*\((?:بحسب|حسب|وفق)[^)]*\)'),
    re.compile(r'\s*\((?:per|according to|source:)[^)]*\)', re.I),
    re.compile(r'^(?:بحسب|حسب)\s+[^:،]+[:،]\s*'),
    re.compile(r'^(?:per|according to)\s+[^:,]+[:,]\s*', re.I),
    re.compile(r'\s*بحسب (?:Google Maps|Bayut|List Magazine|روح المدينة|Visit Saudi|Visit Madinah|عرب نيوز)[^؛.]*'),
    re.compile(r'\s*(?:according to|per) (?:its )?(?:Google|Bayut|List Magazine|Visit Madinah|Visit Saudi|Arab News)[^;.]*', re.I),
    re.compile(r'[؛;.]?\s*(?:تأكد قبل الذهاب|تحقق قبل الزيارة|check before you go|confirm before visiting)\.?', re.I),
]
_FIELDS = ['hours', 'reservationNote', 'visitorAccess', 'bestTime', 'special', 'duration']


def _clean(text):
    for rx in _ATTR:
        text = rx.sub('', text)
    return text.strip(' ؛;،,')


def apply():
    for f in sorted(glob.glob(os.path.join(PLACES, '*.json'))):
        p = json.load(open(f, encoding='utf-8'))
        e = E.get(p['id'], {})
        for key, field in (('s', 'summary'), ('w', 'why'), ('sp', 'special'), ('va', 'visitorAccess'),
                           ('bt', 'bestTime'), ('h', 'hours'), ('rn', 'reservationNote'), ('d', 'duration')):
            if key in e:
                if e[key] is None:
                    p.pop(field, None)
                else:
                    p[field] = {'ar': e[key][0], 'en': e[key][1]}
        for field in _FIELDS:
            v = p.get(field)
            if isinstance(v, dict) and v.get('ar'):
                p[field] = {'ar': _clean(v['ar']), 'en': _clean(v['en'])}
                if not p[field]['ar']:
                    p.pop(field)
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(p, fh, ensure_ascii=False, indent=2)
            fh.write('\n')
    groups = json.load(open(os.path.join(ROOT, 'src', 'data', 'curated.json'), encoding='utf-8'))['groups']
    missing = [i for g in groups for i in g['items'] if i not in E]
    assert not missing, f'no editorial copy for {missing}'


if __name__ == '__main__':
    apply()
