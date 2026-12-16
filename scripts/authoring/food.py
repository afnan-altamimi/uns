from common import place, SRC
LF, LC, H, OV = SRC['listfood'], SRC['listcafe'], SRC['halal'], SRC['ov']
# ---------- Restaurants ----------
place('al-romansiah-salam', 'restaurant', 'مطاعم الرومانسية (فرع السلام)', 'Al Romansiah (Salam branch)', 24.466683, 39.545873, 'overture',
  ('سلسلة سعودية شهيرة للمأكولات الشعبية: كبسة، مندي، مظبي، وصحون كبيرة للمشاركة.', 'A popular Saudi chain for home-style rice dishes — kabsa, mandi, madhbi — served on large sharing platters.'),
  ('إن أردت تجربة الطبق السعودي اليومي كما تأكله العائلات، بسعر معقول وكميات تكفي المجموعة.', 'The easy way to try everyday Saudi rice dishes the way families eat them, at fair prices and in portions for groups.'),
  [OV(), SRC['url']('https://alromansiah.com/', 'Al Romansiah (official website)', ('official', 'menu'))],
  aliases=['Romansiah', 'Romansiyah', 'كبسة', 'مندي', 'kabsa', 'mandi'], tags=['saudi', 'kabsa', 'family', 'sharing'], sub='Saudi cuisine', website='https://alromansiah.com/',
  priceRange='$', familyFriendly=True, setting='indoor', audience=['families', 'groups'], verificationStatus='partially-verified', editorialBasis='editorial')
place('mama-ghanouj', 'restaurant', 'ماما غنوج', 'Mama Ghanouj', 24.467489, 39.579698, 'overture',
  ('مطعم شامي بأجواء بيتية: فلافل وحمص وبابا غنوج وفطور شامي وعصائر طازجة.', 'A home-style Levantine restaurant: falafel, hummus, baba ghanouj, Levantine breakfast and fresh juices.'),
  ('خيار مريح للإفطار أو الغداء الخفيف، وفيه دور علوي مناسب للمجموعات.', 'A relaxed choice for breakfast or a light lunch, with an upstairs room suited to groups.'),
  [LF(), OV(), SRC['url']('http://www.mamaghanouj.com.sa', 'Mama Ghanouj (official website)', ('official',))],
  aliases=['Mama Ghannouj', 'شامي', 'levantine'], tags=['levantine', 'breakfast', 'family'], sub='Levantine', website='http://www.mamaghanouj.com.sa',
  familyFriendly=True, setting='indoor', audience=['families', 'groups'], verificationStatus='partially-verified', editorialBasis='editorial')
place('bahrya-seafood', 'restaurant', 'المطاعم البحرية', 'Bahrya Seafood Restaurant', 24.474281, 39.658904, 'google-maps-link',
  ('مطعم مأكولات بحرية تختار فيه سمكك من المعروض ويُطهى كما تحب.', 'A seafood restaurant where you pick your catch from the display and choose how it is cooked.'),
  ('تجربة «اختر وجبتك» الحجازية المعروفة، بكميات سخية؛ مناسب للعائلات والمجموعات.', 'The classic Hijazi pick-your-fish experience with generous portions — good for families and groups.'),
  [SRC['url']('https://magicpin.com/saudi-arabia/Medina/Al-Khalidiyah-Medina/Restaurant/Bahrya-Restaurants/store/2295c49', 'magicpin — Bahrya Restaurants, King Abdullah Rd (Google Maps location)', ('coordinates',)), LF(), SRC['url']('http://www.bahrya.com', 'Bahrya (official website)', ('official',))],
  aliases=['Bahriya', 'seafood', 'سمك'], tags=['seafood', 'family'], sub='Seafood', website='http://www.bahrya.com', priceRange='$$',
  familyFriendly=True, setting='indoor', audience=['families', 'groups'], verificationStatus='partially-verified', editorialBasis='editorial')
place('shing-yang', 'restaurant', 'شينغ يانغ', 'Shing Yang', 24.476843, 39.658055, 'overture',
  ('مطعم صيني راقٍ بديكور أنيق: ديم سم، شوربات، نودلز ومأكولات بحرية.', 'An upscale Chinese restaurant with elegant décor: dim sum, soups, noodles and seafood.'),
  ('حين تحتاج تغييرًا عن المطبخ العربي أو مكانًا لمناسبة عائلية.', 'For a change from Arabic food or a family celebration.'),
  [LF(), OV()], aliases=['Chinese', 'صيني'], tags=['international', 'chinese', 'celebration'], sub='Chinese', priceRange='$$$',
  familyFriendly=True, setting='indoor', reservation='recommended', audience=['families', 'couples'], verificationStatus='partially-verified', editorialBasis='editorial')
place('huda-turk', 'restaurant', 'مطعم هدى ترك', 'Huda Turk Restaurant', 24.470356, 39.602153, 'overture',
  ('مطعم تركي قريب من الحرم: بيدا وكباب وأطباق تركية مألوفة.', 'A Turkish restaurant near the Haram: pide, kebabs and familiar Turkish staples.'),
  ('وجبة سريعة ومشبعة بين الصلوات في المنطقة المركزية.', 'A quick, filling meal between prayers in the central area.'),
  [H(), OV()], aliases=['Turkish', 'تركي', 'pide'], tags=['turkish', 'near-haram'], sub='Turkish', setting='indoor', familyFriendly=True,
  audience=['pilgrims', 'families'], verificationStatus='partially-verified', editorialBasis='visitor-reported')
place('swiss-butter', 'restaurant', 'سويس بتر', 'Swiss Butter', 24.493702, 39.595441, 'google-maps-link',
  ('مطعم ستيك بقائمة مركّزة: فيليه أو دجاج أو سلمون بصلصة الزبدة السويسرية مع السلطة والخبز.', 'A steakhouse with a focused menu: fillet, chicken or salmon in its signature butter sauce, with salad and bread.'),
  ('قائمة بسيطة يصعب الخطأ فيها، وحلوى الفوندان مشهورة.', 'A simple menu that is hard to get wrong; the molten chocolate fondant is a favourite.'),
  [SRC['url']('https://wanderlog.com/place/details/12095794/swiss-butter-al-oroba', 'Wanderlog — Swiss Butter, Al Oroba Mall (Google Maps location)', ('coordinates',)), LF()], aliases=['steak', 'ستيك'], tags=['steak', 'international'], sub='Steakhouse', priceRange='$$', familyFriendly=True, setting='indoor',
  audience=['couples', 'families'], verificationStatus='partially-verified', editorialBasis='editorial')
place('agate-al-qaswa', 'restaurant', 'أقاتي (القصواء)', 'Agate Café & Restaurant (Al Qaswa)', 24.426388, 39.595559, 'overture',
  ('مطعم ومقهى عصري بنوافذ ممتدة وقائمة عالمية: سوشي ومشويات ومعكرونة وبيتزا.', 'A contemporary café-restaurant with floor-to-ceiling windows and an international menu: sushi, grills, pasta and pizza.'),
  ('يناسب المجموعات المختلفة الأذواق، ويفتح من الصباح الباكر حتى ساعات متأخرة.', 'Good for groups with mixed tastes, open from early morning until late.'),
  [LF(), OV(), SRC['url']('http://agateksa.com/', 'Agate (official website)', ('official',))],
  aliases=['Agate', 'Aqati'], tags=['international', 'brunch', 'late-night'], sub='International', website='http://agateksa.com/', setting='indoor', familyFriendly=True,
  hours=('حسب List Magazine: ٦ص–٢ بعد منتصف الليل.', 'Per List Magazine: 6am–2am.'), audience=['groups', 'couples', 'families'],
  verificationStatus='partially-verified', editorialBasis='editorial')
place('albaik-near-uns', 'restaurant', 'البيك (قرب سكن الأنس)', 'AlBaik (near UNS)', 24.444639, 39.650462, 'overture',
  ('فرع لسلسلة البيك الحجازية الشهيرة بالدجاج المقلي (البروستد) والجمبري، الأقرب إلى سكن الأنس.', 'A branch of AlBaik, the famous Hijazi fried-chicken chain (also known for its shrimp), the closest to UNS.'),
  ('وجبة سعودية «لا بد منها» عند كثير من الزوار، بسعر اقتصادي وخدمة سريعة.', 'A Saudi “must-try” for many visitors — cheap, fast and consistent.'),
  [OV(), SRC['osm'](4108764201), SRC['url']('https://www.albaik.com/', 'AlBaik (official website)', ('official',))],
  aliases=['Al Baik', 'Albaik', 'بروستد', 'broasted'], tags=['near-uns', 'fast-food', 'iconic', 'late-night'], sub='Fast food', website='https://www.albaik.com/',
  priceRange='$', familyFriendly=True, setting='indoor', audience=['families', 'groups', 'solo'], verificationStatus='verified', editorialBasis='editorial', operationalStatus='operating')
place('al-hatab-bakery-qaswa', 'bakery', 'أفران الحطب (القصواء)', 'Afran Al Hatab Bakery (Al Qaswa)', 24.426248, 39.595755, 'overture',
  ('مخبز سعودي معروف بالفطائر والمعجنات والخبز الطازج من الفرن.', 'A Saudi bakery chain known for fresh-from-the-oven fatayer, pastries and bread.'),
  ('فطور سريع وخفيف أو زاد للطريق: فطائر الجبن والزعتر واللحم.', 'A quick breakfast or road snack: cheese, za’atar and meat fatayer.'),
  [OV(), SRC['url']('https://alhatab.com.sa/ar', 'Afran Al Hatab (official website)', ('official',))],
  aliases=['Al Hatab', 'فطائر', 'fatayer'], tags=['breakfast', 'bakery'], website='https://alhatab.com.sa/ar', priceRange='$', familyFriendly=True, setting='indoor',
  verificationStatus='partially-verified', editorialBasis='editorial')
place('kunafa-factory-mohammadiyah', 'dessert', 'مصنع الكنافة (المحمدية)', 'Kunafa Factory (Al Mohammadiyah)', 24.420589, 39.635078, 'overture',
  ('محل كنافة قريب من سكن الأنس قرب بوليفارد المحمدية.', 'A kunafa shop near UNS by Al Mohammadiyah Boulevard.'),
  ('الكنافة بالقشطة من حلويات المدينة الشعبية المعروفة؛ وهذا أقرب خيار لتجربتها.', 'Kunafa with cream is a well-loved sweet in Madinah; this is the nearest place to try it.'),
  [OV(), SRC['url']('https://saudipedia.com/الأكلات-الشعبية-في-منطقة-المدينة-المنورة', 'Saudipedia — popular dishes of the Madinah region', ('culture',))],
  aliases=['Kunafa', 'Knafeh', 'كنافة'], tags=['near-uns', 'sweets'], priceRange='$', setting='indoor', familyFriendly=True,
  verificationStatus='needs-verification', editorialBasis='editorial')
place('anast-mohammadiyah', 'dessert', 'آنست (بوليفارد المحمدية)', 'Anast (Al Mohammadiyah Boulevard)', 24.421911, 39.635473, 'overture',
  ('محل آيس كريم وحلويات في بوليفارد المحمدية، على بُعد دقائق من سكن الأنس.', 'An ice-cream and dessert spot at Al Mohammadiyah Boulevard, minutes from UNS.'),
  ('نزهة حلوة مسائية قريبة للعائلات والأطفال.', 'A sweet evening outing close by for families with children.'),
  [OV(), SRC['url']('https://www.anast.sa/', 'Anast (official website)', ('official',))],
  aliases=['Anast', 'ice cream', 'آيس كريم'], tags=['near-uns', 'ice-cream', 'family'], website='https://www.anast.sa/', priceRange='$', familyFriendly=True, setting='both',
  verificationStatus='partially-verified', editorialBasis='editorial')
place('saadeddin-pastry', 'dessert', 'حلويات سعد الدين', 'Saadeddin Pastry', 24.446454, 39.616538, 'overture',
  ('علامة حلويات سعودية عريقة: معمول، بقلاوة، كيك وتشكيلات هدايا.', 'A long-established Saudi pastry brand: maamoul, baklava, cakes and gift boxes.'),
  ('مكان مضمون لعلبة حلويات تحملها هدية لأهل البيت أو للعائلة.', 'A safe bet for a box of sweets to bring as a gift.'),
  [OV(), SRC['url']('http://www.saadeddin.com', 'Saadeddin (official website)', ('official',))],
  aliases=['Saad Eddin', 'سعدالدين', 'baklava', 'maamoul'], tags=['sweets', 'gifts'], website='http://www.saadeddin.com', priceRange='$$', setting='indoor',
  verificationStatus='partially-verified', editorialBasis='editorial')
place('rose-sweets', 'dessert', 'حلويات روز', 'Rose Sweets', 24.446094, 39.618779, 'overture',
  ('محل حلويات على طريق الأمير عبدالمجيد بتشكيلة من الحلويات الشرقية والكيك.', 'A sweets shop on Prince Abdulmajeed Road with Middle Eastern sweets and cakes.'),
  ('خيار قريب نسبيًا من السكن لحلويات المناسبات والضيافة.', 'A fairly close option for sweets to share or host with.'),
  [OV(), SRC['url']('https://rosesweets.com.sa/', 'Rose Sweets (official website)', ('official',))],
  aliases=['Rose', 'روز'], tags=['sweets'], website='https://rosesweets.com.sa/', priceRange='$$', setting='indoor',
  verificationStatus='needs-verification', editorialBasis='editorial')
# ---------- Cafés ----------
place('soul-specialty-coffee', 'cafe', 'سول للقهوة المختصة', 'Soul Specialty Coffee', 24.41925, 39.620516, 'overture',
  ('مقهى مختص مضيء بجوار حديقة الملك فهد: قهوة سعودية، V60، سبانش لاتيه، ودونات الزعتر بالشوكولاتة.', 'A light-filled specialty café by King Fahd Park: Saudi coffee, V60, Spanish latte and a thyme-chocolate doughnut.'),
  ('من أقرب المقاهي المختصة المميزة إلى سكن الأنس، ويجمع القهوة السعودية مع المختصة.', 'One of the closest standout specialty cafés to UNS, combining Saudi and specialty coffee.'),
  [LC(), OV()], aliases=['Soul coffee', 'سول'], tags=['specialty', 'near-uns', 'saudi-coffee'], sub='Specialty coffee', featured=True,
  setting='indoor', familyFriendly=True, audience=['couples', 'solo', 'remote-workers'], verificationStatus='partially-verified', editorialBasis='editorial')
place('namq-cafe', 'cafe', 'نمق كافيه', 'Namq Cafe', 24.483308, 39.572601, 'overture',
  ('مقهى دافئ في سلطانة قرب الجامعة الإسلامية: قهوة سعودية، فلات وايت، وكورتادو بالباشن فروت.', 'A cosy café in the Sultana area near the Islamic University: Saudi coffee, flat whites and a passion-fruit cortado.'),
  ('مفتوح على مدار الساعة حسب List Magazine — مناسب بعد العشاء أو قبل الفجر.', 'Open 24 hours per List Magazine — handy after Isha or before Fajr.'),
  [LC(), OV(), SRC['url']('https://www.namqcafe.com/', 'Namq Cafe (official website)', ('official',))],
  aliases=['Namq', 'نمق'], tags=['specialty', '24h', 'late-night'], sub='Specialty coffee', website='https://www.namqcafe.com/', setting='indoor',
  hours=('حسب List Magazine: ٢٤ ساعة.', 'Per List Magazine: 24 hours.'), audience=['solo', 'couples', 'remote-workers'],
  verificationStatus='partially-verified', editorialBasis='editorial')
place('raslania', 'cafe', 'رسلانية', 'Raslania', 24.471799, 39.661674, 'overture',
  ('مقهى بنكهات سعودية: لاتيه الكليجا، لاتيه جوز الهند السعودي، وقهوة بالهيل مع التمر، وجلسات خارجية.', 'A café with Saudi flavours — kleija latte, Saudi coconut latte, cardamom signature coffee with dates — and lovely outdoor seating.'),
  ('تجربة قهوة «محلية» بامتياز، ويبيع دلال وفناجين بتصميم أنيق تصلح هدايا.', 'A distinctly local coffee experience; it also sells elegant dallah pots and cups that make good gifts.'),
  [LC(), OV(), SRC['url']('http://raslania.sa/', 'Raslania (official website)', ('official',))],
  aliases=['Raslaniya', 'رسلانيه'], tags=['saudi-coffee', 'outdoor', 'gifts'], sub='Saudi coffee', website='http://raslania.sa/', setting='both',
  hours=('حسب List Magazine: على مدار الساعة.', 'Per List Magazine: open 24/7.'), audience=['couples', 'groups'],
  verificationStatus='needs-verification', editorialBasis='editorial', notes='Overture confidence 0.53 for this branch location; verify.')
place('rate-cafe', 'cafe', 'ريت كافيه', 'Rate Cafe', 24.427852, 39.650463, 'overture',
  ('مقهى في حي الروابي على بعد نحو كيلومتر من سكن الأنس.', 'A café in Ar Rawabi, about a kilometre from UNS.'),
  ('من أقرب المقاهي المستقلة إلى السكن لقهوة الصباح.', 'One of the nearest independent cafés for a morning coffee.'),
  [OV()], aliases=['Rate'], tags=['near-uns'], setting='indoor', neighborhood=('الروابي', 'Ar Rawabi'),
  verificationStatus='needs-verification', editorialBasis='unverified', curated=False)
place('barns-hijra-road', 'cafe', 'بارنز (طريق الهجرة)', "Barn's (Al Hijra Road)", 24.442808, 39.635771, 'overture',
  ('فرع لسلسلة «بارنز» السعودية للقهوة، قرب مستشفى الولادة والأطفال.', 'A branch of Saudi coffee chain Barn’s, near the Maternity and Children Hospital.'),
  ('قهوة سريعة ومضمونة قريبة من السكن.', 'Reliable quick coffee close to UNS.'),
  [OV(), SRC['url']('https://barns.com.sa/en', "Barn's (official website)", ('official',))],
  aliases=['Barns', 'بارنز'], tags=['near-uns', 'chain'], website='https://barns.com.sa/en', priceRange='$', setting='indoor',
  verificationStatus='partially-verified', editorialBasis='editorial', curated=False)
place('coffee-address-king-abdullah', 'cafe', 'عنوان القهوة (طريق الملك عبدالله الفرعي)', 'Coffee Address (King Abdullah Branch Rd)', 24.421101, 39.621669, 'overture',
  ('فرع لعلامة قهوة سعودية على طريق الملك عبدالله الفرعي.', 'A branch of a Saudi coffee brand on King Abdullah Branch Road.'),
  ('محطة قهوة على الطريق بين السكن وقباء.', 'A coffee stop on the way between UNS and Quba.'),
  [OV(), SRC['url']('http://addresscafe.sa/', 'Coffee Address (official website)', ('official',))],
  aliases=['Address cafe', 'عنوان'], tags=['chain'], website='http://addresscafe.sa/', setting='indoor',
  verificationStatus='partially-verified', editorialBasis='editorial', curated=False)
place('lagom-cafe', 'cafe', 'لاغوم كافيه', 'Lagom Cafe', 24.433365, 39.65527, 'overture',
  ('مقهى ولاونج قريب من سكن الأنس على طريق الملك عبدالله.', 'A café-lounge close to UNS near King Abdullah Road.'),
  ('خيار قريب للجلسة المسائية.', 'A nearby option for an evening sit-down.'),
  [OV()], aliases=['Lagom', 'لاقوم'], tags=['near-uns'], setting='indoor',
  verificationStatus='needs-verification', editorialBasis='unverified', curated=False)
