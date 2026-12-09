// ============================================================
//  بيانات العيادة — المصدر الوحيد لكل محتوى الموقع
//  عدّل هنا، وبعدها شغّل:  node build.mjs
// ============================================================

export const site = {
  demo: true,
  phone: "+201224499708",
  whatsapp: "201224499708",
  phoneDisplay: "0122 444 9708",
  brand: {
    ar: { name: "عيادة سما", tagline: "لصحة أفضل.. لحياة أجمل" },
    en: { name: "Sama Dental", tagline: "Better health, a better life" }
  },
  city: { ar: "كفر الشيخ", en: "Kafr El-Sheikh" },
  address: { ar: "شارع الجيش، أمام برج المحافظة، كفر الشيخ", en: "El-Geish St., in front of the governorate tower, Kafr El-Sheikh" },
  mapQuery: "عيادة أسنان كفر الشيخ",
  // مواعيد العمل — نفس القيم مستخدمة في حساب الأوقات المتاحة
  hours: { open: "10:00", close: "21:00", closedDays: [5] }, // 5 = الجمعة
  slotMinutes: 30,
  // بيانات قاعدة البيانات (Supabase). سيبه فاضي = الموقع بيشتغل في وضع العرض
  supabase: {
    url: "https://dsxmqqfgtyqjvmlasqtw.supabase.co",
    anonKey: "sb_publishable_9zRqrHy8KBoydA0CepM9VA_lXoYivTH"
  }
};

export const ui = {
  ar: {
    dir: "rtl",
    lang: "ar",
    nav: { services: "خدماتنا", why: "ليه إحنا", doctors: "الأطباء", articles: "مقالات", reviews: "آراء المرضى", book: "احجز موعد" },
    book: "احجز موعد", bookWa: "احجز على واتساب", call: "اتصل بينا", callShort: "اتصال",
    bookDoctor: (n) => "احجز مع " + n,
    readMore: "اقرأ التفاصيل",
    allServices: "كل الخدمات",
    home: "الرئيسية",
    faqTitle: "أسئلة شائعة",
    beforeAfter: "قبل وبعد",
    before: "قبل", after: "بعد",
    illustrative: "صور توضيحية",
    otherLang: "English",
    otherLangHref: "en/",
    hours: "مواعيد العمل",
    address: "العنوان",
    map: "افتح الموقع على الخريطة",
    contact: "تواصل معانا",
    quickLinks: "روابط سريعة",
    rights: "كل الحقوق محفوظة",
    whatsappLine: "واتساب",
    slotsTitle: "اختار ميعاد",
    slotsHint: "المواعيد المتاحة خلال الأسبوعين الجايين. الميعاد اللي مش ظاهر يبقى محجوز.",
    pickDay: "اختار اليوم",
    pickTime: "اختار الساعة",
    name: "الاسم",
    phoneLabel: "رقم الموبايل",
    service: "الخدمة",
    notes: "ملاحظات (اختياري)",
    confirm: "أكد الحجز على واتساب",
    noSlots: "مفيش مواعيد فاضية في اليوم ده، جرّب يوم تاني.",
    pickFirst: "اختار اليوم والساعة الأول.",
    bookingNote: "الحجز بيتبعت على واتساب، وبنأكده لك في نفس اليوم.",
    years: "سنة خبرة",
    articlesTitle: "مقالات طبية",
    articlesSub: "معلومات مكتوبة ببساطة عن أسنانك، من فريق العيادة.",
    minRead: "دقائق قراءة",
    backToHome: "رجوع للرئيسية",
    servicesSub: "كل خدمة ليها صفحتها، وفيها التفاصيل والأسعار وطريقة الحجز.",
    page: "صفحة"
  },
  en: {
    dir: "ltr",
    lang: "en",
    nav: { services: "Services", why: "Why us", doctors: "Doctors", articles: "Articles", reviews: "Reviews", book: "Book" },
    book: "Book a visit", bookWa: "Book on WhatsApp", call: "Call us", callShort: "Call",
    bookDoctor: (n) => "Book with " + n,
    readMore: "Read more",
    allServices: "All services",
    home: "Home",
    faqTitle: "Frequently asked",
    beforeAfter: "Before & after",
    before: "Before", after: "After",
    illustrative: "Illustrative images",
    otherLang: "العربية",
    otherLangHref: "../",
    hours: "Opening hours",
    address: "Address",
    map: "Open in Maps",
    contact: "Contact",
    quickLinks: "Quick links",
    rights: "All rights reserved",
    whatsappLine: "WhatsApp",
    slotsTitle: "Pick a time",
    slotsHint: "Available times for the next two weeks. Times that are not shown are already booked.",
    pickDay: "Pick a day",
    pickTime: "Pick a time",
    name: "Name",
    phoneLabel: "Mobile number",
    service: "Service",
    notes: "Notes (optional)",
    confirm: "Confirm on WhatsApp",
    noSlots: "No free times that day. Try another day.",
    pickFirst: "Pick a day and a time first.",
    bookingNote: "Your request opens in WhatsApp and we confirm it the same day.",
    years: "years of experience",
    articlesTitle: "Articles",
    articlesSub: "Plain-language dental advice from the clinic team.",
    minRead: "min read",
    backToHome: "Back to home",
    servicesSub: "Each service has its own page with details, pricing and booking.",
    page: "page"
  }
};

export const hero = {
  ar: {
    eyebrow: "عيادة أسنان في كفر الشيخ",
    h1a: "ابتسامة صحية", h1b: "تبدأ من أول زيارة",
    lead: "فريق متخصص في تجميل وزراعة وتقويم الأسنان، بأحدث الأجهزة وتعقيم كامل. بنشرحلك كل خطوة وأسعارها قبل ما نبدأ، والمواعيد مظبوطة من غير انتظار.",
    points: ["تعقيم بمعايير عالمية", "سعر واضح قبل العلاج", "بدون انتظار طويل"],
    stats: [["12", "سنة خبرة"], ["4500+", "مريض"], ["800+", "حالة زراعة"], ["4.9", "تقييم المرضى"]]
  },
  en: {
    eyebrow: "A dental clinic in Kafr El-Sheikh",
    h1a: "A healthy smile", h1b: "starts with one visit",
    lead: "A team focused on cosmetic dentistry, implants and orthodontics, with modern equipment and full sterilisation. We explain every step and its price before we start, and appointments run on time.",
    points: ["International sterilisation standards", "Clear price before treatment", "No long waits"],
    stats: [["12", "years of practice"], ["4500+", "patients"], ["800+", "implants placed"], ["4.9", "patient rating"]]
  }
};

export const why = {
  ar: {
    eyebrow: "ليه إحنا", h2: "مش بس علاج… إحنا بنطمنك",
    items: [
      ["تشخيص قبل أي شغل", "أشعة وفحص كامل الأول، وبعدها بنكتبلك خطة العلاج والتكلفة على ورق."],
      ["تعقيم لكل مريض", "أدوات معقمة في أجهزة أوتوكلاف، وأكياس مفتوحة قدامك في كل جلسة."],
      ["أسعار واضحة", "مفيش مفاجآت في الآخر. بتعرف تكلفة كل جلسة قبل ما تبدأ، وتقدر تقسّمها."],
      ["متابعة بعد العلاج", "بنكلمك بعد الجلسة نتطمن عليك، ومواعيد متابعة مجانية بعد الزراعة والتقويم."]
    ]
  },
  en: {
    eyebrow: "Why us", h2: "More than treatment — peace of mind",
    items: [
      ["Diagnosis before anything", "X-rays and a full exam first, then your treatment plan and its cost written down."],
      ["Sterile for every patient", "Autoclave-sterilised instruments, pouches opened in front of you each visit."],
      ["Clear pricing", "No surprises at the end. You know each visit's cost before we start, and can split it."],
      ["Follow-up after treatment", "We call after the visit, with free follow-ups after implants and orthodontics."]
    ]
  }
};

export const services = [
  {
    slug: "implants",
    icon: "implant",
    ar: {
      title: "زراعة الأسنان",
      short: "زراعة فورية بغرسات معتمدة، وتخدير موضعي عشان الجلسة تعدي بهدوء.",
      h1: "زراعة أسنان في كفر الشيخ",
      meta: "زراعة أسنان في كفر الشيخ بغرسات معتمدة، أشعة وتخطيط رقمي قبل الزراعة، ومتابعة مجانية بعد الجراحة. احجز على واتساب.",
      lead: "الزراعة بديل ثابت للسن المفقود: غرسة تيتانيوم بتتحط في عظم الفك وبتشتغل زي جذر السن، وبعدها التركيبة النهائية. بنعمل أشعة وتخطيط رقمي الأول عشان نحدد المقاس والمكان بدقة.",
      bullets: ["غرسات معتمدة بضمان", "تخدير موضعي وجلسة هادية", "أشعة وتخطيط رقمي قبل الزراعة", "متابعة مجانية بعد الجراحة"],
      steps: [
        ["الكشف والأشعة", "فحص كامل وأشعة مقطعية لتقييم العظم وتحديد الغرسة المناسبة."],
        ["الجراحة", "زرع الغرسة تحت تخدير موضعي، والجلسة بتاخد من 45 لـ 90 دقيقة."],
        ["التركيبة", "بعد التئام العظم (3–6 شهور) بنحط التركيبة النهائية بلون أسنانك."]
      ],
      faq: [
        ["الزراعة مؤلمة؟", "الجراحة بتتعمل تحت تخدير موضعي، فمش بتحس بألم وقتها. بعد الجلسة ممكن يكون في تورم خفيف بيتحسن في 2–3 أيام، وبنوصفلك مسكن."],
        ["الزراعة بتعيش قد إيه؟", "مع العناية والمتابعة المنتظمة، الغرسات بتعيش سنين طويلة، وبنعمل فحص دوري للتأكد إن اللثة والعظم حولها سليمين. بنعمل فحص دوري للتأكد إن اللثة والعظم حول الغرسة سليمين."],
        ["ممكن أزرع أكتر من سن في نفس الجلسة؟", "أيوه، وبنحدد ده بعد الأشعة. في حالات كتير بنزرع ضرسين أو أكتر في جلسة واحدة."]
      ]
    },
    en: {
      title: "Dental implants",
      short: "Immediate implants with certified fixtures and a calm, locally anaesthetised visit.",
      h1: "Dental implants in Kafr El-Sheikh",
      meta: "Dental implants in Kafr El-Sheikh with certified fixtures, digital planning and free follow-up after surgery. Book on WhatsApp.",
      lead: "An implant is a fixed replacement for a missing tooth: a titanium fixture placed in the jaw that works like a natural root, then the final crown on top. We take X-rays and plan digitally first so the size and position are precise.",
      bullets: ["Certified, warranted fixtures", "Local anaesthetic, calm visit", "X-ray and digital planning first", "Free follow-up after surgery"],
      steps: [
        ["Exam and imaging", "A full exam and a CT scan to assess the bone and pick the right fixture."],
        ["Surgery", "The fixture is placed under local anaesthetic; the visit takes 45 to 90 minutes."],
        ["The crown", "After the bone heals (3–6 months) we fit a final crown matched to your teeth."]
      ],
      faq: [
        ["Is it painful?", "Surgery is done under local anaesthetic, so there is no pain during it. Mild swelling afterwards settles in 2–3 days, and we prescribe pain relief."],
        ["How long do implants last?", "With good care and regular follow-up implants last many years, and we check the gum and bone around them at each visit. We check the gum and bone around the fixture at each visit."],
        ["Can I get more than one implant at once?", "Yes, and the X-rays decide that. Many patients receive two or more implants in a single visit."]
      ]
    }
  },
  {
    slug: "veneers",
    icon: "tooth",
    ar: {
      title: "تجميل الأسنان",
      short: "هوليوود سمايل وفينير وحشوات تجميلية بنفس لون السن، بتصميم يناسب وشك.",
      h1: "تجميل الأسنان والفينير في كفر الشيخ",
      meta: "فينير وهوليوود سمايل في كفر الشيخ بتصميم رقمي للابتسامة وحشوات تجميلية بلون السن. احجز استشارة على واتساب.",
      lead: "تجميل الأسنان مش مقاس واحد للكل. بنصمم الابتسامة على شكل الوش والشفايف ولون البشرة، وبنجرب التصميم على الكمبيوتر (Digital Smile Design) قبل ما نلمس أي سن.",
      bullets: ["تصميم رقمي للابتسامة قبل التنفيذ", "فينير خزف رقيق يحافظ على السن", "حشوات تجميلية بلون السن", "تسليم في جلسات قليلة"],
      steps: [
        ["استشارة وتصميم", "صور وفحص، وبعدها تصميم الابتسامة على الكمبيوتر وتجربته معاك."],
        ["التحضير", "تحضير بسيط للأسنان وأخذ المقاسات، مع تركيب تركيبة مؤقتة."],
        ["التركيب", "تركيب الفينير النهائي وضبط الإطباق واللون."]
      ],
      faq: [
        ["الفينير بيضر الأسنان؟", "الفينير الخزفي بيحتاج تحضير بسيط جدًا من طبقة المينا. بنحافظ على أكبر قدر من السن، وفي حالات كتير بنستخدم فينير بدون تحضير."],
        ["الفينير بيفرق عن التبييض؟", "التبييض بيغيّر لون الأسنان الطبيعية، أما الفينير بيغيّر الشكل واللون والمقاس. لو المشكلة في الترتيب أو الشكل، الفينير هو الحل."],
        ["النتيجة بتعيش قد إيه؟", "الفينير بيعيش سنين طويلة مع العناية، وبنعمل جلسة متابعة وتلميع كل فترة."]
      ]
    },
    en: {
      title: "Cosmetic dentistry",
      short: "Veneers, smile design and tooth-coloured fillings shaped around your face.",
      h1: "Veneers and smile design in Kafr El-Sheikh",
      meta: "Veneers and smile design in Kafr El-Sheikh with digital previews and tooth-coloured fillings. Book a consultation on WhatsApp.",
      lead: "Cosmetic dentistry is not one size fits all. We design the smile around your face, lips and skin tone, and you see a digital preview before we touch a tooth.",
      bullets: ["Digital smile preview first", "Thin porcelain veneers that preserve enamel", "Tooth-coloured fillings", "Finished in a few visits"],
      steps: [
        ["Consultation and design", "Photos and an exam, then a computer smile design you approve with us."],
        ["Preparation", "Minimal preparation and impressions, with temporary veneers fitted."],
        ["Fitting", "The final veneers are bonded, with bite and shade adjusted."]
      ],
      faq: [
        ["Do veneers damage teeth?", "Porcelain veneers need only a very thin layer of enamel removed. We preserve as much tooth as possible, and in many cases use no-preparation veneers."],
        ["How is this different from whitening?", "Whitening changes the colour of your natural teeth; veneers change shape, colour and size. If the issue is shape or alignment, veneers are the answer."],
        ["How long do they last?", "Veneers last many years with care, and we schedule polishing and check-ups."]
      ]
    }
  },
  {
    slug: "orthodontics",
    icon: "braces",
    ar: {
      title: "تقويم الأسنان",
      short: "تقويم معدني وتقويم شفاف للكبار والصغار، بمتابعة شهرية وخطة واضحة.",
      h1: "تقويم الأسنان في كفر الشيخ",
      meta: "تقويم أسنان معدني وشفاف للكبار والصغار في كفر الشيخ، بخطة علاج ومتابعة شهرية. احجز على واتساب.",
      lead: "التقويم مش بس للشكل: الأسنان المرصوصة غلط بتصعّب التنظيف وبتزود تسوس والتهاب اللثة. بنعمل خطة تقويم واضحة المدة والتكلفة قبل ما نبدأ.",
      bullets: ["تقويم معدني وتقويم شفاف", "خطة علاج بمدة وتكلفة معروفة", "متابعة شهرية منتظمة", "مناسب للأطفال والكبار"],
      steps: [
        ["فحص وأشعة", "فحص وأشعة بانورامية ومقاسات لتحديد نوع التقويم المناسب."],
        ["التركيب", "تركيب التقويم أو أول Aligner، مع شرح العناية والتنظيف."],
        ["المتابعة", "زيارة كل 3–4 أسابيع لضبط التقويم لحد ما نوصل للنتيجة."]
      ],
      faq: [
        ["التقويم بياخد قد إيه؟", "من 12 لـ 24 شهر حسب الحالة. بنقولك المدة المتوقعة في الاستشارة الأولى بعد الأشعة."],
        ["التقويم الشفاف أفضل؟", "الشفاف أنضف وأسهل في التنظيف ومش باين، لكن مش مناسب لكل الحالات. بنحدد النوع بعد الفحص."],
        ["التقويم مؤلم؟", "بتحس بضغط خفيف 2–3 أيام بعد كل ضبط، وده طبيعي وبيخف لوحده."]
      ]
    },
    en: {
      title: "Orthodontics",
      short: "Metal and clear braces for adults and children, with monthly follow-up and a clear plan.",
      h1: "Orthodontics in Kafr El-Sheikh",
      meta: "Metal and clear braces for adults and children in Kafr El-Sheikh, with a treatment plan and monthly follow-up. Book on WhatsApp.",
      lead: "Braces are not only about looks: crooked teeth are harder to clean and raise the risk of decay and gum inflammation. We agree a plan with a known duration and cost before starting.",
      bullets: ["Metal and clear aligners", "A plan with known time and cost", "Regular monthly follow-up", "For children and adults"],
      steps: [
        ["Exam and imaging", "An exam, panoramic X-ray and impressions to choose the right appliance."],
        ["Fitting", "The braces or first aligner go on, with care and cleaning explained."],
        ["Follow-up", "A visit every 3–4 weeks to adjust until the result is reached."]
      ],
      faq: [
        ["How long does treatment take?", "12 to 24 months depending on the case. We give you the expected time at the first consultation."],
        ["Are clear aligners better?", "Aligners are cleaner, easier to keep clean and less visible, but they do not suit every case. The exam decides."],
        ["Does it hurt?", "You feel mild pressure for 2–3 days after each adjustment. That is normal and settles."]
      ]
    }
  },
  {
    slug: "whitening",
    icon: "whitening",
    ar: {
      title: "تبييض بالليزر",
      short: "جلسة واحدة في العيادة، مع تقليل الحساسية.",
      h1: "تبييض الأسنان بالليزر في كفر الشيخ",
      meta: "تبييض أسنان بالليزر في كفر الشيخ، جلسة واحدة تفرق 3–5 درجات، مع تلميع وتقليل الحساسية. احجز على واتساب.",
      lead: "التبييض مش بيفتح لون الأسنان بالطلاء، هو بيرجع اللون الطبيعي بعد إزالة الصبغات اللي في طبقة المينا. بنعمل تنظيف وتلميع قبل الجلسة عشان النتيجة تكون أوضح وثابتة.",
      bullets: ["جلسة واحدة من 45 دقيقة", "جلسة واحدة في العيادة", "تقليل الحساسية بجيل خاص", "نتيجة واضحة من أول جلسة"],
      steps: [
        ["تنظيف وتلميع", "إزالة الجير والصبغات السطحية عشان الجيل يوصل للمينا."],
        ["التبييض", "تطبيق الجيل وتشغيل الليزر على مراحل، من 45 لـ 60 دقيقة."],
        ["العناية", "تعليمات 48 ساعة (ممنوع شاي وقهوة وتدخين) عشان اللون يثبت."]
      ],
      faq: [
        ["التبييض بيضر المينا؟", "التبييض بإشراف طبيب وبتركيز مناسب مش بيضر المينا. الخطر بييجي من منتجات التبييض المنزلية بدون إشراف."],
        ["النتيجة بتعيش قد إيه؟", "بيختلف من شخص للتاني حسب التدخين والشاي والقهوة، وجلسة تنشيط بتساعد اللون يفضل أطول."],
        ["التبييض بيفتح الحشوات؟", "لأ. الحشوات والتركيبات مش بتفتح لونها، فممكن تحتاج تغيير بعد التبييض لو اللون مختلف."]
      ]
    },
    en: {
      title: "Laser whitening",
      short: "A single in-clinic visit, with sensitivity care.",
      h1: "Laser teeth whitening in Kafr El-Sheikh",
      meta: "Laser teeth whitening in Kafr El-Sheikh: one visit, 3–5 shades lighter, polishing and sensitivity care included. Book on WhatsApp.",
      lead: "Whitening does not paint the teeth: it lifts the stains held in the enamel and returns the natural shade. We clean and polish first so the result is clearer and lasts longer.",
      bullets: ["A single 45-minute visit", "A single visit", "A gel that limits sensitivity", "Visible from the first visit"],
      steps: [
        ["Clean and polish", "Tartar and surface stains removed so the gel reaches the enamel."],
        ["Whitening", "Gel applied and the laser run in stages, 45 to 60 minutes."],
        ["Aftercare", "48 hours without tea, coffee or smoking so the shade sets."]
      ],
      faq: [
        ["Does it damage enamel?", "Whitening under a dentist's supervision at the right concentration does not damage enamel. The risk comes from unsupervised home kits."],
        ["How long does it last?", "It varies with smoking, tea and coffee, and a top-up visit helps the shade last longer."],
        ["Do fillings whiten too?", "No. Fillings and crowns keep their shade, so they may need replacing after whitening if the colour no longer matches."]
      ]
    }
  },
  {
    slug: "root-canal",
    icon: "heart",
    ar: {
      title: "علاج العصب",
      short: "علاج جذور بأجهزة روتاري ودقة عالية، عادةً في جلسة واحدة وبدون وجع.",
      h1: "علاج عصب الأسنان في كفر الشيخ",
      meta: "علاج عصب بدون ألم في كفر الشيخ بأجهزة روتاري وتخدير موضعي، غالبًا في جلسة واحدة. احجز على واتساب.",
      lead: "علاج العصب بينقذ السن بدل خلعه: بنشيل النسيج الملتهب من جوه السن، ننضفه ونقفله. الأجهزة الروتاري بتخلي الجلسة أسرع وأدق، والتخدير بيخليها بدون ألم.",
      bullets: ["بدون ألم بتخدير موضعي", "أجهزة روتاري حديثة", "غالبًا في جلسة واحدة", "بننقذ السن بدل خلعه"],
      steps: [
        ["تشخيص", "أشعة واختبارات لتحديد السن المصاب وسبب الالتهاب."],
        ["تنظيف القنوات", "شيل النسيج الملتهب وتنظيف القنوات وتعقيمها."],
        ["الحشو النهائي", "حشو القنوات وتركيب حشوة أو تاج لحماية السن."]
      ],
      faq: [
        ["الجلسة بتاخد وقت؟", "من 60 لـ 90 دقيقة عادةً، والحالات البسيطة بتخلص في جلسة واحدة."],
        ["ممكن أرجع أشتغل بعدها؟", "أيوه، بتقدر ترجع يومك عادي بعد ما يخف أثر التخدير. ممكن حساسية خفيفة أول 48 ساعة."],
        ["السن بيفضل ضعيف بعد علاج العصب؟", "السن بيبقى أنشف شوية، عشان كده بننصح بتاج أو حشوة قوية على الأضراس لحمايته من الكسر."]
      ]
    },
    en: {
      title: "Root canal treatment",
      short: "Rotary root canals done precisely, usually in one painless visit.",
      h1: "Root canal treatment in Kafr El-Sheikh",
      meta: "Painless root canal treatment in Kafr El-Sheikh with rotary instruments and local anaesthetic, usually in one visit. Book on WhatsApp.",
      lead: "A root canal saves the tooth instead of removing it: we clear the inflamed tissue inside, disinfect and seal it. Rotary instruments make the visit faster and more precise, and anaesthetic keeps it painless.",
      bullets: ["Painless with local anaesthetic", "Modern rotary instruments", "Usually one visit", "Saves the tooth instead of extraction"],
      steps: [
        ["Diagnosis", "X-rays and tests to find the affected tooth and the cause."],
        ["Cleaning the canals", "Inflamed tissue removed, canals cleaned and disinfected."],
        ["Final filling", "Canals sealed, then a filling or crown protects the tooth."]
      ],
      faq: [
        ["How long does it take?", "Usually 60 to 90 minutes, and simple cases finish in one visit."],
        ["Can I work afterwards?", "Yes, once the anaesthetic wears off you can carry on with your day. Mild sensitivity for 48 hours is normal."],
        ["Is the tooth weaker afterwards?", "It is slightly more brittle, which is why we recommend a crown or a strong filling on back teeth."]
      ]
    }
  },
  {
    slug: "cleaning",
    icon: "clean",
    ar: {
      title: "تنظيف الجير",
      short: "إزالة الجير والتلميع، ونصايح عملية للعناية اليومية بالفرشاة والخيط.",
      h1: "تنظيف الجير واللثة في كفر الشيخ",
      meta: "تنظيف جير وتلميع الأسنان في كفر الشيخ، وعلاج التهاب اللثة، ونصايح عناية يومية. احجز على واتساب.",
      lead: "الجير المتراكم مش بس شكل وحش: هو السبب الأول لالتهاب اللثة ونزيفها، وبيتسبب في رائحة الفم. التنظيف الدوري كل 6 شهور بيحافظ على اللثة والعظم حول الأسنان.",
      bullets: ["إزالة جير فوق وتحت اللثة", "تلميع الأسنان بعد التنظيف", "تقييم حالة اللثة", "نصايح عناية مناسبة لحالتك"],
      steps: [
        ["فحص اللثة", "قياس الجيوب اللثوية وتحديد درجة الالتهاب."],
        ["التنظيف", "إزالة الجير بالموجات فوق الصوتية ثم تنعيم السطح."],
        ["التلميع والنصايح", "تلميع بالمعجون المخصص وخطة عناية يومية."]
      ],
      faq: [
        ["التنظيف بيفرق كل قد إيه؟", "كل 6 شهور للناس العادية، وكل 3–4 شهور للمدخنين أو اللي عندهم التهاب لثة."],
        ["التنظيف بيضعف الأسنان؟", "لأ. اللي بيطلع هو الجير مش المينا، والإحساس المؤقت بعد الجلسة بيخف في يوم أو يومين."],
        ["بينزف اللثة بعد التنظيف؟", "نزيف بسيط أول يوم وارد جدًا وده علامة إن اللثة كانت ملتهبة، وبيخف مع الاستمرار في التنظيف."]
      ]
    },
    en: {
      title: "Cleaning and gum care",
      short: "Tartar removal, polishing and practical daily care advice.",
      h1: "Tartar removal and gum care in Kafr El-Sheikh",
      meta: "Tartar removal, polishing and gum treatment in Kafr El-Sheikh, with practical daily care advice. Book on WhatsApp.",
      lead: "Built-up tartar is not just unsightly: it is the leading cause of gum inflammation, bleeding and bad breath. Cleaning every six months protects the gum and bone around your teeth.",
      bullets: ["Tartar removed above and below the gum", "Polishing after cleaning", "A gum assessment", "Advice matched to your case"],
      steps: [
        ["Gum exam", "Pocket depth measured and the level of inflammation recorded."],
        ["Cleaning", "Tartar removed with an ultrasonic scaler, then the surface smoothed."],
        ["Polish and advice", "Polishing paste, plus a daily care plan."]
      ],
      faq: [
        ["How often should I come?", "Every six months for most people, every 3–4 months for smokers or anyone with gum disease."],
        ["Does cleaning weaken teeth?", "No. What comes off is tartar, not enamel, and any sensitivity settles within a day or two."],
        ["Will my gums bleed after?", "Light bleeding on the first day is common and shows the gum was inflamed. It settles with regular cleaning."]
      ]
    }
  }
];

export const doctors = [
  { ar: { name: "د. أحمد سامي", role: "أخصائي تجميل وتقويم الأسنان", bio: "أخصائي تجميل الأسنان. (بيانات تجريبية للعرض)" },
    en: { name: "Dr. Ahmed Samy", role: "Cosmetic dentistry and orthodontics", bio: "Cosmetic dentistry. (sample data)" } },
  { ar: { name: "د. مريم عبد الرحمن", role: "أخصائية علاج جذور وحشوات تجميلية", bio: "أخصائية علاج جذور وحشوات تجميلية. (بيانات تجريبية للعرض)" },
    en: { name: "Dr. Mariam Abdelrahman", role: "Endodontics and cosmetic fillings", bio: "Endodontics and cosmetic fillings. (sample data)" } },
  { ar: { name: "د. يوسف الشريف", role: "أخصائي زراعة وجراحة الفم", bio: "أخصائي زراعة وجراحة فم. (بيانات تجريبية للعرض)" },
    en: { name: "Dr. Youssef El-Sherif", role: "Implantology and oral surgery", bio: "Implantology and oral surgery. (sample data)" } }
];

export const reviews = [
  { ar: { text: "دخلت خايف من علاج العصب، وطلعت في ساعة ونص من غير أي وجع. الدكتور شرح كل خطوة قبل ما يعملها.", name: "محمود ع." },
    en: { text: "I walked in scared of a root canal and walked out ninety minutes later with no pain. The doctor explained every step first.", name: "Mahmoud A." } },
  { ar: { text: "عملت فينير عند د. أحمد والنتيجة طبيعية جدًا، محدش عرف إني عملت حاجة. شغل نضيف جدًا.", name: "سارة م." },
    en: { text: "I had veneers with Dr. Ahmed and they look completely natural. Nobody could tell I had anything done.", name: "Sara M." } },
  { ar: { text: "المواعيد مظبوطة، مفيش انتظار، والعيادة نضيفة. حجزت على واتساب وردوا عليّ في نفس الدقيقة.", name: "إسلام ر." },
    en: { text: "Appointments run on time, no waiting, and the clinic is spotless. I booked on WhatsApp and they replied within a minute.", name: "Islam R." } },
  { ar: { text: "زرعت ضرسين من سنة والمتابعة مستمرة لحد دلوقتي. حاسس إنهم مهتمين بيا مش بس بالفلوس.", name: "هدى ص." },
    en: { text: "Two implants a year ago and the follow-up still continues. They care about me, not just the bill.", name: "Hoda S." } }
];

export const faq = [
  { ar: ["هل علاج العصب مؤلم؟", "الجلسة بتتعمل بتخدير موضعي، فمش بتحس بألم وقت العلاج. ممكن يكون في حساسية خفيفة أول يوم، وبنوصفلك مسكن مناسب."],
    en: ["Is a root canal painful?", "The visit is done under local anaesthetic, so there is no pain during treatment. Mild sensitivity on the first day is possible and we prescribe pain relief."] },
  { ar: ["كام سعر الزراعة أو الفينير؟", "السعر بيتحدد بعد الكشف والأشعة، لأن كل حالة مختلفة. بنقولك التكلفة الكاملة قبل ما نبدأ، وتقدر تقسّمها على جلسات."],
    en: ["What do implants or veneers cost?", "The price is set after the exam and X-rays, because every case differs. You get the full cost before we start, and you can split it across visits."] },
  { ar: ["بتستقبلوا أطفال؟", "أيوه، وعندنا تعامل مخصص للأطفال عشان ميتخافوش من زيارة الدكتور."],
    en: ["Do you see children?", "Yes, with an approach built for children so they are not afraid of the dentist."] },
  { ar: ["في مواعيد مسائية؟", "العيادة شغالة لحد 9 بالليل من السبت للخميس، فبتقدر تحجز بعد الشغل أو بعد المدرسة."],
    en: ["Are there evening appointments?", "The clinic runs until 9 pm Saturday to Thursday, so you can come after work or school."] },
  { ar: ["لازم أحجز قبلها؟", "الأفضل تحجز على واتساب عشان تختار الميعاد اللي يناسبك وتستغل وقتك، بس بنستقبل حالات طوارئ في نفس اليوم حسب المتاح."],
    en: ["Do I need to book?", "Booking on WhatsApp is best so you get the time that suits you. Same-day emergencies are seen when a slot allows."] }
];

export const beforeAfter = [
  { img: "clinic-ba-1.jpg", ar: "تجميل أسنان أمامية", en: "Front teeth veneers" },
  { img: "clinic-ba-2.jpg", ar: "تبييض وتلميع", en: "Whitening and polishing" }
];

export const articles = [
  {
    slug: "implant-guide",
    ar: {
      title: "زراعة الأسنان: كل اللي محتاج تعرفه قبل ما تبدأ",
      excerpt: "الزراعة مش عملية مخيفة زي ما الناس فاكرة. إيه اللي بيحصل في كل خطوة، ومتى تحتاج زراعة بدل جسر أو طقم؟",
      meta: "دليل مبسط لزراعة الأسنان: مين المناسب للزراعة، خطوات العملية، والمدة والتكلفة والعناية بعد الزراعة.",
      sections: [
        ["الزراعة بتشتغل إزاي؟", "الغرسة مسمار من التيتانيوم بيتحط في عظم الفك، والعظم بيلتحم حواليه في عملية اسمها الالتحام العظمي. بعدها بنحط التركيبة — التاج — اللي بتبقى زي السن الطبيعي في الشكل والوظيفة."],
        ["مين المناسب للزراعة؟", "أي حد فقد سن أو أكتر وعنده عظم كافي ولثة سليمة. المدخنين محتاجين تقليل التدخين قبل وبعد العملية، ومرضى السكر لازم يكون السكر متظبط. الأشعة المقطعية هي اللي بتحدد في الآخر."],
        ["الزراعة أحسن من الجسر؟", "الجسر بيحتاج برد الأسنان المجاورة السليمة، أما الزراعة فمش بتلمس الأسنان التانية وبتحافظ على العظم من الضمور. عشان كده بنفضّل الزراعة لما تكون الحالة مناسبة."],
        ["المدة والتكلفة", "الجراحة نفسها جلسة واحدة، وبعدها 3–6 شهور للالتحام، ثم التركيبة. التكلفة بتتحدد بعد الأشعة لأنها بتعتمد على عدد الغرسات ونوعها وحاجة العظم لتعويض."],
        ["العناية بعد الزراعة", "فرشاة ناعمة وخيط أو فرشاة بين الأسنان، ومضمضة موصوفة، وزيارة متابعة بعد أسبوع وبعد 3 شهور. التدخين هو أكبر عدو للزراعة."]
      ]
    },
    en: {
      title: "Dental implants: what to know before you start",
      excerpt: "Implant surgery is less frightening than most people expect. What happens at each step, and when is an implant better than a bridge?",
      meta: "A plain guide to dental implants: who is suitable, the steps, how long it takes, what it costs and how to care for it.",
      sections: [
        ["How an implant works", "A titanium screw is placed in the jaw and the bone bonds around it, a process called osseointegration. A crown is then fitted that looks and works like a natural tooth."],
        ["Who is suitable", "Anyone who has lost one or more teeth with enough bone and healthy gums. Smokers need to cut down before and after surgery, and diabetics need their sugar controlled. A CT scan makes the final call."],
        ["Implant or bridge?", "A bridge requires cutting down the healthy teeth either side, while an implant leaves them untouched and prevents bone loss. That is why we prefer implants when the case allows."],
        ["Time and cost", "Surgery is a single visit, then 3–6 months of healing, then the crown. Cost depends on the number and type of fixtures and whether bone grafting is needed."],
        ["Caring for it", "A soft brush plus floss or interdental brushes, a prescribed rinse, and follow-ups at one week and three months. Smoking is an implant's worst enemy."]
      ]
    }
  },
  {
    slug: "whitening-myths",
    ar: {
      title: "التبييض بيضر الأسنان؟ ٥ حاجات الناس بتغلط فيها",
      excerpt: "معجون التبييض، والليمون وبيكربونات الصودا… إيه اللي بينفع فعلًا وإيه اللي بيضر المينا؟",
      meta: "حقائق عن تبييض الأسنان: هل يضر المينا، وهل معجون التبييض والليمون والبيكربونات بتنفع؟",
      sections: [
        ["التبييض مش بيضعف المينا", "التبييض بإشراف طبيب بيشتغل على الصبغات جوه المينا ومش بيشيل طبقة منها. الإحساس المؤقت بعد الجلسة سببه انفتاح قنوات المينا، وبيرجع طبيعي في يوم أو يومين."],
        ["معجون التبييض مش بيبيّض", "معظم معاجين التبييض بتشيل صبغات سطحية بمواد كاشطة. النتيجة بتبان شوية، لكن الإكثار منها بيضعف المينا. الأفضل معجون فيه فلورايد."],
        ["الليمون والبيكربونات خطر", "حمض الليمون بياكل المينا، والبيكربونات بتحكها. الاتنين بيضروا أكتر ما بينفعوا، والنتيجة اللي بتشوفها على السوشيال ميديا مؤقتة وبتكلفك طبقة من أسنانك."],
        ["التبييض مش لكل حد", "الحشوات والتركيبات مش بتفتح، والحمل والرضاعة والتسوس النشط أسباب لتأجيل الجلسة. الفحص الأول هو اللي بيحدد."],
        ["إزاي تحافظ على النتيجة", "أول 48 ساعة بدون شاي وقهوة وتدخين، وبعدها تقليل المشروبات الملونة واستخدام شفاطة. جلسة تنشيط كل سنة بتفضل اللون."]
      ]
    },
    en: {
      title: "Does whitening damage teeth? Five common myths",
      excerpt: "Whitening toothpaste, lemon and baking soda: what actually works and what wears enamel away?",
      meta: "Facts about teeth whitening: does it damage enamel, and do whitening toothpaste, lemon and baking soda work?",
      sections: [
        ["Whitening does not weaken enamel", "Supervised whitening lifts stains held inside the enamel without removing a layer of it. The temporary sensitivity afterwards comes from open enamel pores and settles in a day or two."],
        ["Whitening toothpaste does not whiten", "Most whitening toothpastes remove surface stains with abrasives. You see a small change, but overuse wears enamel. A fluoride toothpaste is the better habit."],
        ["Lemon and baking soda are harmful", "Citric acid dissolves enamel and baking soda scrubs it. Both do more harm than good, and the results people post online are short-lived and cost you enamel."],
        ["Not everyone is a candidate", "Fillings and crowns do not lighten, and pregnancy, breastfeeding or active decay mean waiting. The exam decides."],
        ["Keeping the result", "No tea, coffee or smoking for the first 48 hours, then fewer coloured drinks and a straw. A yearly top-up holds the shade."]
      ]
    }
  },
  {
    slug: "braces-care",
    ar: {
      title: "إزاي تحافظ على تقويمك في البيت",
      excerpt: "التقويم بيشتغل بنسبة كبيرة على نظافة الأسنان. ٦ عادات بتحمي التقويم وتمنع التسوس أثناء العلاج.",
      meta: "نصايح العناية بالتقويم: تنظيف الأسنان بالتقويم، الأكل الممنوع، والتعامل مع السلك اللي بيجرح.",
      sections: [
        ["النظافة أهم من مدة العلاج", "الأكل بيلزق حوالين التقويم، والتسوس تحت السلك بيبدأ بسرعة. فرشاة رأسها صغير + فرشاة بين الأسنان = أساس التنظيف."],
        ["الأكل الممنوع", "العلكة، الكراميل، المكسرات الصلبة، والتفاح بالسن. قطع الأكل الصلب لقطع صغيرة وكلها بالضروس الخلفية."],
        ["لو السلك جرحك", "شمع التقويم على الجزء البارز، ومضمضة بماء وملح. لو السلك طلع من مكانه كلمنا قبل ما تحاول تظبطه بنفسك."],
        ["المواعيد مش رفاهية", "كل ضبط بيحرك السن خطوة. تأخير الزيارة بيطوّل مدة العلاج وبيزود فرصة التسوس."],
        ["بعد ما التقويم يتشال", "المثبت (Retainer) هو اللي بيحافظ على النتيجة. لو سيبته، الأسنان بترجع في شهور."]
      ]
    },
    en: {
      title: "How to look after braces at home",
      excerpt: "Braces depend on clean teeth. Six habits that protect the appliance and prevent decay during treatment.",
      meta: "Braces care advice: cleaning with braces, foods to avoid, and what to do when a wire pokes.",
      sections: [
        ["Hygiene matters more than treatment length", "Food packs around brackets and decay under a wire starts fast. A small-headed brush plus interdental brushes is the basis."],
        ["Foods to avoid", "Chewing gum, toffee, hard nuts and biting whole apples. Cut hard food small and chew on the back teeth."],
        ["When a wire pokes", "Orthodontic wax on the sharp end and a salt-water rinse. If a wire comes loose, call us before trying to fix it yourself."],
        ["Appointments are not optional", "Each adjustment moves a tooth one step. Missed visits lengthen treatment and raise the risk of decay."],
        ["After the braces come off", "The retainer is what keeps the result. Skip it and teeth drift back within months."]
      ]
    }
  }
];
