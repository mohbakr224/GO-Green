export type Language = 'ar' | 'en';

export const STITCH_LOGO_URL = '/assets/aistudio/Go_Green0-01_28e342cb.png';

export const HERO_IMAGE_URL =
  '/src/assets/images/hero_yemen_green_clean_1797156119252.jpg';

export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/company/go-green-p/',
  instagram: 'https://www.instagram.com/go.green.proj?knvt=MWl3ZXU3eGNrdDdj',
  facebook: 'https://www.facebook.com/share/19uqKuziHz/',
  whatsapp: 'https://wa.me/967782490719',
  phoneDisplay: '+967 782 490 719',
  phoneHref: 'tel:+967782490719',
} as const;

export interface TrainingDomain {
  id: string;
  value: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  durationAr: string;
  durationEn: string;
  audienceAr: string;
  audienceEn: string;
  modulesAr: string[];
  modulesEn: string[];
}

export const TRAINING_DOMAINS: TrainingDomain[] = [
  {
    id: 'sustainable-agriculture',
    value: 'sustainable-agriculture',
    icon: 'agriculture',
    titleAr: 'الزراعة المستدامة',
    titleEn: 'Sustainable Agriculture',
    subtitleEn: 'Sustainable Agriculture',
    descriptionAr:
      'تعزيز الممارسات الزراعية الصديقة للبيئة، وتحسين إنتاج الغذاء بكفاءة، مع الحفاظ على الموارد الطبيعية وتقليل الأثر البيئي.',
    descriptionEn:
      'Promoting eco-friendly farming practices, improving efficient food production, conserving natural resources, and minimizing environmental impact.',
    durationAr: '4 أسابيع · تطبيق ميداني',
    durationEn: '4 Weeks · Field Practice',
    audienceAr: 'المزارعون، المهندسون الزراعيون، ومشاريع الأمن الغذائي',
    audienceEn: 'Farmers, agricultural engineers, and food-security initiatives',
    modulesAr: [
      'إدارة التربة العضوية والتسميد الحيوي',
      'أنظمة الري الذكية وترشيد استهلاك المياه',
      'الإدارة المتكاملة للآفات دون مبيدات كيميائية ضارة',
    ],
    modulesEn: [
      'Organic soil management and bio-composting',
      'Smart drip irrigation and water conservation systems',
      'Integrated pest management without harmful chemical pesticides',
    ],
  },
  {
    id: 'waste-management-circular-economy',
    value: 'waste-management-circular-economy',
    icon: 'recycling',
    titleAr: 'إدارة النفايات والاقتصاد الدائري',
    titleEn: 'Waste Management & Circular Economy',
    subtitleEn: 'Waste Management & Circular Economy',
    descriptionAr:
      'تنمية مهارات فرز وإدارة النفايات وإعادة تدويرها، وتحويل المخلفات إلى موارد ومنتجات ذات قيمة بما يدعم الاستدامة البيئية والاقتصادية.',
    descriptionEn:
      'Developing skills in waste sorting, management, and recycling—turning discarded materials into valuable resources and products that support ecological and economic sustainability.',
    durationAr: '3 أسابيع · ورش عمل تطبيقية',
    durationEn: '3 Weeks · Hands-on Workshops',
    audienceAr: 'رواد الأعمال البيئيون، البلديات، ومديرو المنشآت',
    audienceEn: 'Eco-entrepreneurs, municipal teams, and facility managers',
    modulesAr: [
      'نماذج الاقتصاد الدائري وتصميم دورة حياة المنتج',
      'تقنيات الفرز من المصدر وإعادة تدوير البلاستيك والورق',
      'تحويل المخلفات العضوية إلى سماد وطاقة حيوية',
    ],
    modulesEn: [
      'Circular economy models and product lifecycle design',
      'Source-separation methods and plastic/paper recycling workflows',
      'Converting organic waste into compost and biogas value streams',
    ],
  },
  {
    id: 'sustainable-architecture-design',
    value: 'sustainable-architecture-design',
    icon: 'architecture',
    titleAr: 'العمارة والتصميم المستدام',
    titleEn: 'Sustainable Architecture & Design',
    subtitleEn: 'Sustainable Architecture & Design',
    descriptionAr:
      'تمكين الأفراد والمهنيين من تصميم حلول معمارية وداخلية مبتكرة ومستدامة، تعظّم كفاءة الطاقة والموارد، وتخلق مساحات صحية وعصرية.',
    descriptionEn:
      'Empowering designers and professionals to craft innovative sustainable architectural and interior solutions that maximize energy and resource efficiency while creating healthy modern spaces.',
    durationAr: '5 أسابيع · استوديو تصميم',
    durationEn: '5 Weeks · Design Studio',
    audienceAr: 'المعماريون، مصممو الديكور، ومهندسو البناء',
    audienceEn: 'Architects, interior designers, and civil engineers',
    modulesAr: [
      'التصميم المناخي السلبي والتهوية والإضاءة الطبيعية',
      'اختيار مواد البناء المحلية الصديقة للبيئة',
      'تحسين كفاءة الطاقة والمياه في المباني السكنية والتجارية',
    ],
    modulesEn: [
      'Passive climatic design, natural ventilation, and daylighting',
      'Selecting low-impact local and traditional building materials',
      'Optimizing energy and water efficiency in residential & commercial spaces',
    ],
  },
  {
    id: 'renewable-energy',
    value: 'renewable-energy',
    icon: 'solar_power',
    titleAr: 'الطاقة المتجددة',
    titleEn: 'Renewable Energy',
    subtitleEn: 'Renewable Energy',
    descriptionAr:
      'تعزيز المعرفة بتقنيات الطاقة النظيفة والمتجددة، وتمكين المشاركين من تطبيق حلول عملية لتوليد الطاقة بكفاءة واستدامة.',
    descriptionEn:
      'Advancing knowledge of clean, renewable energy technologies and equipping participants to deploy practical, efficient power generation solutions.',
    durationAr: '4 أسابيع · مختبر عملي',
    durationEn: '4 Weeks · Practical Lab',
    audienceAr: 'الفنيون، مهندسو الكهرباء، وأصحاب المشاريع',
    audienceEn: 'Technicians, electrical engineers, and project owners',
    modulesAr: [
      'تصميم وحساب أحمال منظومات الطاقة الشمسية الكهروضوئية',
      'معايير التركيب الآمن وصيانة البطاريات والمحوّلات',
      'تدقيق كفاءة الطاقة وتقليل الفاقد الكهربائي',
    ],
    modulesEn: [
      'Sizing and designing solar photovoltaic (PV) power systems',
      'Safe installation standards, battery storage, and inverter maintenance',
      'Energy efficiency audits and reducing electrical distribution losses',
    ],
  },
  {
    id: 'coffee-product-innovation',
    value: 'coffee-product-innovation',
    icon: 'coffee',
    titleAr: 'البن والابتكار الإبداعي',
    titleEn: 'Coffee & Product Innovation',
    subtitleEn: 'Coffee & Product Innovation',
    descriptionAr:
      'تنمية الأفكار الإبداعية المرتبطة بمنتجات البن ومشتقاته، وتحويلها إلى مشاريع ومنتجات مبتكرة ذات قيمة اقتصادية وثقافية.',
    descriptionEn:
      'Cultivating creative ideas around coffee and its by-products, transforming them into innovative ventures and products with high economic and cultural value.',
    durationAr: '3 أسابيع · حاضنة أفكار',
    durationEn: '3 Weeks · Product Lab',
    audienceAr: 'منتجو البن، رواد الأعمال، والمبتكرون في قطاع الأغذية',
    audienceEn: 'Coffee producers, entrepreneurs, and food-product innovators',
    modulesAr: [
      'الاستفادة المستدامة من قشور البن ومخلفات التحميص',
      'ابتكار منتجات غذائية وتجميلية وتغليف صديق للبيئة',
      'بناء الهوية الثقافية وتسويق البن اليمني عالمياً',
    ],
    modulesEn: [
      'Sustainable upcycling of coffee husks (cascara) and roasting by-products',
      'Crafting innovative value-added products with eco-friendly packaging',
      'Cultural storytelling and sustainable global branding for Yemeni coffee',
    ],
  },
  {
    id: 'green-entrepreneurship-corporate-sustainability',
    value: 'green-entrepreneurship-corporate-sustainability',
    icon: 'trending_up',
    titleAr: 'ريادة الأعمال الخضراء واستدامة الشركات والمؤسسات',
    titleEn: 'Green Entrepreneurship & Corporate Sustainability',
    subtitleEn: 'Green Entrepreneurship & Corporate Sustainability',
    descriptionAr:
      'تمكين الأفراد ورواد الأعمال والشركات من تبنّي ممارسات مستدامة، وتطوير مشاريع خضراء، وإدارة الموارد بكفاءة وتقليل الهدر.',
    descriptionEn:
      'Equipping entrepreneurs and organizations to adopt sustainable operations, launch green ventures, manage resources efficiently, and cut operational waste.',
    durationAr: '4 أسابيع · دراسات حالة',
    durationEn: '4 Weeks · Case Studies',
    audienceAr: 'أصحاب المشاريع الناشئة، المدراء التنفيذيون، وفرق الاستدامة',
    audienceEn: 'Startup founders, executives, and corporate sustainability teams',
    modulesAr: [
      'إعداد نموذج العمل الأخضر ودراسة الجدوى البيئية',
      'سياسات الاستدامة المؤسسية وتقليل البصمة الكربونية',
      'سلاسل الإمداد المستدامة والوصول للتمويل الأخضر',
    ],
    modulesEn: [
      'Green business model canvas and environmental feasibility assessment',
      'Corporate sustainability policies and carbon-footprint reduction',
      'Sustainable supply chains and green impact financing readiness',
    ],
  },
  {
    id: 'environmental-content-creation',
    value: 'environmental-content-creation',
    icon: 'campaign',
    titleAr: 'صناعة المحتوى البيئي',
    titleEn: 'Environmental Content Creation',
    subtitleEn: 'Environmental Content Creation',
    descriptionAr:
      'تأهيل المشاركين لإنتاج محتوى بيئي هادف ومؤثر، يساهم في نشر الوعي بالقضايا البيئية والاستدامة عبر مختلف المنصات الرقمية والإعلامية.',
    descriptionEn:
      'Training participants to produce purposeful, compelling environmental media that raises public awareness about sustainability across digital and broadcast platforms.',
    durationAr: '3 أسابيع · مشروع تخرج إعلامي',
    durationEn: '3 Weeks · Media Capstone',
    audienceAr: 'صناع المحتوى، الصحفيون، والناشطون البيئيون',
    audienceEn: 'Content creators, journalists, and environmental advocates',
    modulesAr: [
      'تبسيط المفاهيم البيئية وتحويلها إلى قصص مؤثرة',
      'مهارات التصوير والمونتاج للحملات التوعوية الرقمية',
      'تخطيط حملات التأثير المجتمعي عبر منصات التواصل',
    ],
    modulesEn: [
      'Translating scientific environmental topics into compelling storytelling',
      'Video production and editing techniques for digital awareness campaigns',
      'Planning community-impact campaigns across social media channels',
    ],
  },
];

export const OBJECTIVES = [
  { numAr: '١', numEn: '01', titleAr: 'نشر الوعي البيئي', titleEn: 'Spreading Environmental Awareness', highlight: false },
  { numAr: '٢', numEn: '02', titleAr: 'تنمية المهارات العملية', titleEn: 'Developing Practical Skills', highlight: false },
  { numAr: '٣', numEn: '03', titleAr: 'تشجيع الممارسات المستدامة', titleEn: 'Encouraging Sustainable Practices', highlight: false },
  { numAr: '٤', numEn: '04', titleAr: 'دعم ريادة الأعمال الخضراء', titleEn: 'Supporting Green Entrepreneurship', highlight: false },
  { numAr: '٥', numEn: '05', titleAr: 'تعزيز كفاءة الموارد', titleEn: 'Enhancing Resource Efficiency', highlight: false },
  { numAr: '٦', numEn: '06', titleAr: 'تمكين الشباب', titleEn: 'Empowering Youth', highlight: false },
  { numAr: '٧', numEn: '07', titleAr: 'تعزيز دور الإعلام البيئي', titleEn: 'Strengthening Environmental Media', highlight: true },
];

export const CORE_VALUES = [
  { icon: 'eco', labelAr: 'الاستدامة', labelEn: 'Sustainability' },
  { icon: 'build', labelAr: 'التطبيق العملي', labelEn: 'Practical Application' },
  { icon: 'lightbulb', labelAr: 'الابتكار', labelEn: 'Innovation' },
  { icon: 'verified_user', labelAr: 'المسؤولية', labelEn: 'Responsibility' },
  { icon: 'groups', labelAr: 'التعاون', labelEn: 'Collaboration' },
  { icon: 'autorenew', labelAr: 'التطوير المستمر', labelEn: 'Continuous Growth' },
];

export const GUIDING_PRINCIPLES = [
  { labelAr: 'التعلّم بالممارسة', labelEn: 'Learning by Doing' },
  { labelAr: 'حلول واقعية وقابلة للتطبيق', labelEn: 'Realistic, Actionable Solutions' },
  { labelAr: 'الشمول وإتاحة المعرفة', labelEn: 'Inclusivity & Open Knowledge' },
  { labelAr: 'الأثر قبل المظاهر', labelEn: 'Impact Over Appearances' },
  { labelAr: 'المعرفة الموثوقة', labelEn: 'Credible, Evidence-Based Knowledge' },
  { labelAr: 'الترابط بين البيئة والاقتصاد والمجتمع', labelEn: 'Synergy Between Environment, Economy & Society' },
];

export const UI_COPY = {
  ar: {
    pageTitle: 'GO GREEN – التدريب وتنمية المهارات الخضراء | صنعاء، اليمن',
    announcement: 'منصة GO GREEN للتدريب وتنمية المهارات الخضراء | برامج تطبيقية متخصصة في الاستدامة',
    locationShort: 'صنعاء، اليمن',
    nav: {
      home: 'الرئيسية',
      about: 'عن المشروع',
      domains: 'مجالات التدريب',
      values: 'القيم والمبادئ',
      contact: 'اتصل بنا',
    },
    langButton: 'EN',
    langAria: 'Switch to English',
    registerNow: 'سجل الآن',
    hero: {
      kicker: 'منصة تدريبية متخصصة في المهارات الخضراء',
      titlePrefix: 'GO GREEN – التدريب وتنمية ',
      titleAccent: 'المهارات الخضراء',
      subtitle:
        'مشروع متخصص في التدريب وتنمية المهارات الخضراء، يهدف إلى نشر الوعي البيئي وتمكين الأفراد والمهنيين ورواد الأعمال والشركات من اكتساب معارف ومهارات عملية تساعدهم على تبنّي ممارسات أكثر استدامة.',
      quote:
        'نؤمن بأن الاستدامة تبدأ بالمعرفة، وتنمو بالمهارة، وتتحقق بالممارسة؛ لذلك نركز على تقديم تجارب تعليمية تجمع بين المعرفة والتطبيق.',
      primaryCta: 'استكشف مجالات التدريب',
      secondaryCta: 'تواصل معنا',
      badgeTopLabel: 'مسارات متكاملة',
      badgeTopValue: '7 مجالات تدريبية',
      badgeBottomTitle: 'تطبيق عملي 100%',
      badgeBottomDesc: 'تجارب تعليمية تجمع بين المعرفة والتطبيق',
      badgeBottomTag: 'تدريب متخصص',
    },
    visionMission: {
      kicker: 'عن المشروع',
      title: 'رؤيتنا ورسالتنا',
      subtitle: 'نعمل على بناء جيل واعٍ ومؤهل لقيادة التحول نحو الاقتصاد الأخضر والاستدامة.',
      visionTitle: 'رؤيتنا',
      visionBody:
        'أن نكون منصة تدريبية رائدة في تنمية المهارات الخضراء وتعزيز ثقافة الاستدامة، والمساهمة في بناء مجتمع أكثر وعيًا وقدرة على ابتكار وتطبيق حلول مستدامة.',
      missionTitle: 'رسالتنا',
      missionBody:
        'تقديم برامج تدريبية تطبيقية ومتخصصة تمكّن الأفراد والمهنيين ورواد الأعمال والمؤسسات من اكتساب المهارات الخضراء، وتبنّي الممارسات المستدامة، وتحويل المعرفة والأفكار إلى حلول ومشاريع تسهم في حماية البيئة وتحقيق التنمية المستدامة.',
    },
    domainsSection: {
      kicker: 'البرامج التدريبية',
      title: 'مجالات التدريب السبعة',
      subtitle:
        'مسارات تدريبية متخصصة تجمع بين المعرفة النظرية والتطبيق العملي لتأهيل الكوادر في مختلف قطاعات الاستدامة.',
      viewDetails: 'استعراض تفاصيل المسار',
      filterAll: 'جميع المجالات',
      programsTitle: 'البرامج والدورات التدريبية المفتوحة',
      programsSubtitle: 'تصفح الدورات المجدولة الحالية أو القادمة وسجّل مقعدك مباشرة.',
      programsAll: 'جميع البرامج',
      programsUpcoming: 'البرامج القادمة',
      programsEmpty: 'لا توجد دورات مجدولة مفتوحة للتسجيل حالياً. يمكنك اختيار مجال التدريب وإرسال استفسارك أدناه وسنتواصل معك فور فتح التسجيل.',
      programsLoading: 'جارٍ تحميل البرامج التدريبية...',
      enrollProgram: 'سجل في البرنامج',
      trainerLabel: 'المدرب:',
      startDateLabel: 'تاريخ البدء:',
      durationLabel: 'المدة:',
      locationLabel: 'الموقع:',
      priceLabel: 'الرسوم:',
      freeLabel: 'مجاني',
      registrationClosedLabel: 'التسجيل مغلق',
    },
    objectivesSection: {
      kicker: 'غاياتنا الاستراتيجية',
      title: 'أهدافنا',
      subtitle: 'نسعى من خلال برامجنا التدريبية إلى تحقيق أثر ملموس ومستدام على مستوى الفرد والمجتمع.',
    },
    valuesSection: {
      kicker: 'ثقافة العمل والتدريب',
      title: 'قيمنا ومبادئنا',
      subtitle: 'الركائز الأخلاقية والمهنية التي توجه كافة برامجنا ومبادراتنا التدريبية.',
      coreValuesTitle: 'قيمنا الأساسية',
      guidingPrinciplesTitle: 'مبادئنا التوجيهية',
    },
    contactSection: {
      kicker: 'تواصل معنا والتسجيل',
      title: 'ابدأ رحلتك في تعلم المهارات الخضراء',
      subtitle:
        'يسعد فريق GO GREEN باستقبال استفساراتكم وطلبات التسجيل في البرامج التدريبية وورش العمل التطبيقية في صنعاء.',
      addressLabel: 'العنوان الرئيسي:',
      addressValue: 'صنعاء - شارع حدة - بالقرب من جولة الرويشان - الجمهورية اليمنية',
      phoneLabel: 'الهاتف وخدمة المتدربين:',
      emailLabel: 'البريد الإلكتروني:',
      hoursLabel: 'ساعات العمل الرسمية:',
      hoursValue: 'السبت - الخميس: 9:00 صباحاً – 8:00 مساءً',
      facebookCta: 'فيسبوك',
      instagramCta: 'إنستغرام',
      linkedinCta: 'لينكدإن',
      whatsappCta: 'تواصل عبر واتساب',
      formTitle: 'التسجيل في البرامج التدريبية أو طلب استشارة',
      formSubtitle:
        'املأ البيانات التالية وسيتواصل معك فريق التدريب خلال 24 ساعة لتزويدك بالتفاصيل والمواعيد.',
      fullNameLabel: 'الاسم الكامل *',
      fullNamePlaceholder: 'مثال: محمد عبدالله الحيمي',
      emailFieldLabel: 'البريد الإلكتروني *',
      emailFieldPlaceholder: 'name@example.com',
      phoneFieldLabel: 'رقم الهاتف أو الواتساب *',
      phoneFieldPlaceholder: '77X XXX XXX',
      domainLabel: 'مجال التدريب المطلوب *',
      domainPlaceholder: 'اختر مجال التدريب...',
      programSelectLabel: 'البرنامج التدريبي المحدد *',
      programSelectPlaceholder: 'اختر البرنامج التدريبي...',
      requestTypeLabel: 'نوع الطلب',
      generalInquiryType: 'استفسار عام / طلب تدريب',
      programRegistrationType: 'تسجيل في برنامج مفتوح',
      locationLabel: 'المدينة / الجهة (أفراد أو مؤسسات)',
      locationPlaceholder: 'مثال: صنعاء، فرد، شركة، مؤسسة',
      messageLabel: 'ملاحظات أو استفسارات إضافية *',
      messagePlaceholder: 'أخبرنا عن اهتماماتك التدريبية أو أي استفسار آخر...',
      submitBtn: 'إرسال الطلب الآن',
      submitRegistrationBtn: 'تأكيد التسجيل في البرنامج',
      submittingBtn: 'جارٍ الإرسال...',
      privacyNote: 'نضمن سرية بياناتك التامة ولا نقوم بمشاركتها مع أي أطراف أخرى.',
      noOpenProgramsNotice:
        'لا توجد برامج تدريبية مفتوحة للتسجيل المباشر حالياً. يمكنك اختيار «استفسار عام / طلب تدريب» وتحديد المجال الذي يهمك، وسيتواصل معك فريقنا فور فتح الدورات القادمة.',
      successTitle: 'تم استلام طلبك بنجاح!',
      successBody:
        'شكراً لتواصلك مع منصة GO GREEN. تم حفظ طلبك في النظام وسيتواصل معك فريق التدريب خلال 24 ساعة لتزويدك بالتفاصيل والمواعيد.',
      programSuccessTitle: 'تم تسجيلك في البرنامج بنجاح!',
      programSuccessBody:
        'تم حفظ طلب تسجيلك في البرنامج التدريبي ضمن تسجيلات البرامج، وسيتواصل معك منسق التدريب قريباً لتأكيد المقعد والمواعيد.',
      submitAnother: 'إرسال طلب آخر',
      validationError: 'يرجى تعبئة جميع الحقول المطلوبة وإدخال بريد إلكتروني ورقم هاتف صحيحين.',
    },
    footer: {
      summary:
        'منصة تدريبية متخصصة في تنمية المهارات الخضراء وتعزيز ثقافة الاستدامة، لتمكين الأفراد والمهنيين ورواد الأعمال والمؤسسات من بناء مستقبل أكثر استدامة.',
      quickLinksTitle: 'روابط الوصول السريع',
      branchTitle: 'فرع صنعاء',
      branchAddress: 'شارع حدة - بالقرب من جولة الرويشان',
      branchHours: 'السبت - الخميس: 9ص - 8م',
      copyright: '© 2025 GO GREEN صنعاء، اليمن. جميع الحقوق محفوظة.',
      privacy: 'سياسة الخصوصية',
      terms: 'الشروط والأحكام',
      tagline: 'التدريب وتنمية المهارات الخضراء',
      objectivesLink: 'أهدافنا',
    },
    modal: {
      duration: 'المدة ونمط التدريب',
      audience: 'الفئة المستهدفة',
      curriculum: 'أبرز المحاور التطبيقية',
      enroll: 'سجّل في هذا المسار',
      close: 'إغلاق',
    },
  },
  en: {
    pageTitle: 'GO GREEN – Green Skills Training & Development | Sana\'a, Yemen',
    announcement: 'GO GREEN Platform for Green Skills Training | Applied Sustainability Programs',
    locationShort: 'Sana\'a, Yemen',
    nav: {
      home: 'Home',
      about: 'About',
      domains: 'Training Domains',
      values: 'Values',
      contact: 'Contact',
    },
    langButton: 'عربي',
    langAria: 'التبديل إلى اللغة العربية',
    registerNow: 'Register Now',
    hero: {
      kicker: 'Specialized Green Skills Training Platform',
      titlePrefix: 'GO GREEN – Training & ',
      titleAccent: 'Green Skills',
      subtitle:
        'A specialized initiative dedicated to green skills development, raising environmental awareness, and equipping individuals, professionals, entrepreneurs, and companies with practical expertise to adopt sustainable practices.',
      quote:
        'We believe sustainability begins with knowledge, grows through skill, and is realized through practice—so every program blends conceptual clarity with hands-on application.',
      primaryCta: 'Explore Training Domains',
      secondaryCta: 'Contact Us',
      badgeTopLabel: 'Integrated Tracks',
      badgeTopValue: '7 Training Domains',
      badgeBottomTitle: '100% Practical Focus',
      badgeBottomDesc: 'Learning experiences uniting knowledge & practice',
      badgeBottomTag: 'Specialized Training',
    },
    visionMission: {
      kicker: 'About the Project',
      title: 'Our Vision & Mission',
      subtitle: 'Building an aware, skilled generation to lead the transition toward a green economy and lasting sustainability.',
      visionTitle: 'Our Vision',
      visionBody:
        'To be a leading training platform in developing green skills and advancing a culture of sustainability, contributing to a more conscious society capable of innovating and applying sustainable solutions.',
      missionTitle: 'Our Mission',
      missionBody:
        'Delivering specialized, hands-on training programs that empower individuals, professionals, entrepreneurs, and organizations to acquire green skills, adopt sustainable practices, and turn ideas into impactful environmental projects.',
    },
    domainsSection: {
      kicker: 'Training Programs',
      title: 'The Seven Training Domains',
      subtitle:
        'Focused learning tracks uniting theoretical foundations with real-world practice across key sustainability sectors.',
      viewDetails: 'View Track Syllabus',
      filterAll: 'All Domains',
      programsTitle: 'Available & Upcoming Programs',
      programsSubtitle: 'Browse currently scheduled training cohorts and register your seat directly.',
      programsAll: 'All Programs',
      programsUpcoming: 'Upcoming Only',
      programsEmpty: 'No scheduled cohorts are currently open for registration. Select a training domain and submit an inquiry below to be notified first.',
      programsLoading: 'Loading training programs...',
      enrollProgram: 'Register for Program',
      trainerLabel: 'Trainer:',
      startDateLabel: 'Start Date:',
      durationLabel: 'Duration:',
      locationLabel: 'Location:',
      priceLabel: 'Fee:',
      freeLabel: 'Free',
      registrationClosedLabel: 'Registration Closed',
    },
    objectivesSection: {
      kicker: 'Strategic Goals',
      title: 'Our Objectives',
      subtitle: 'Through our training programs, we aim to achieve tangible, lasting impact for individuals and communities.',
    },
    valuesSection: {
      kicker: 'Culture & Ethics',
      title: 'Values & Guiding Principles',
      subtitle: 'The ethical and professional pillars guiding every training initiative we deliver.',
      coreValuesTitle: 'Core Values',
      guidingPrinciplesTitle: 'Guiding Principles',
    },
    contactSection: {
      kicker: 'Contact & Registration',
      title: 'Start Your Green Skills Journey',
      subtitle:
        'The GO GREEN team welcomes your inquiries and registration requests for our applied training programs and workshops in Sana\'a.',
      addressLabel: 'Headquarters:',
      addressValue: 'Sana\'a - Hadda Street - Near Al-Ruwaishan Roundabout - Republic of Yemen',
      phoneLabel: 'Phone & Trainee Support:',
      emailLabel: 'Email Address:',
      hoursLabel: 'Working Hours:',
      hoursValue: 'Saturday – Thursday: 9:00 AM – 8:00 PM',
      facebookCta: 'Facebook',
      instagramCta: 'Instagram',
      linkedinCta: 'LinkedIn',
      whatsappCta: 'Chat via WhatsApp',
      formTitle: 'Program Registration & Consultation',
      formSubtitle:
        'Complete the form below and our training coordinators will contact you within 24 hours with schedules and enrollment details.',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'e.g. Mohammed Abdullah Al-Haimi',
      emailFieldLabel: 'Email Address *',
      emailFieldPlaceholder: 'name@example.com',
      phoneFieldLabel: 'Phone or WhatsApp Number *',
      phoneFieldPlaceholder: '77X XXX XXX',
      domainLabel: 'Preferred Training Domain *',
      domainPlaceholder: 'Select a training domain...',
      programSelectLabel: 'Specific Program *',
      programSelectPlaceholder: 'Select a training program...',
      requestTypeLabel: 'Request Type',
      generalInquiryType: 'General Inquiry / Consultation',
      programRegistrationType: 'Open Program Registration',
      locationLabel: 'City / Organization (Individual or Corporate)',
      locationPlaceholder: 'e.g. Sana\'a, Individual, Company, NGO',
      messageLabel: 'Notes or Additional Questions *',
      messagePlaceholder: 'Tell us about your learning goals or any specific questions...',
      submitBtn: 'Submit Request',
      submitRegistrationBtn: 'Confirm Program Registration',
      submittingBtn: 'Submitting...',
      privacyNote: 'Your information is kept strictly confidential and is never shared with third parties.',
      noOpenProgramsNotice:
        'No scheduled programs are currently open for direct enrollment. Switch to "General Inquiry / Consultation" and select your preferred field so our team can notify you as soon as upcoming cohorts open.',
      successTitle: 'Request Received Successfully!',
      successBody:
        'Thank you for reaching out to GO GREEN. Your submission has been saved and our training team will contact you within 24 hours.',
      programSuccessTitle: 'Program Registration Confirmed!',
      programSuccessBody:
        'Your program registration has been saved under Program Registrations. Our training coordinator will reach out shortly with schedule details.',
      submitAnother: 'Submit Another Request',
      validationError: 'Please complete all required fields and provide a valid email and phone number.',
    },
    footer: {
      summary:
        'A specialized training platform dedicated to green skills and sustainability culture, empowering individuals, professionals, entrepreneurs, and organizations to build a greener future.',
      quickLinksTitle: 'Quick Links',
      branchTitle: 'Sana\'a Branch',
      branchAddress: 'Hadda Street - Near Al-Ruwaishan Roundabout',
      branchHours: 'Sat – Thu: 9 AM – 8 PM',
      copyright: '© 2025 GO GREEN Sana\'a, Yemen. All rights reserved.',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      tagline: 'Green Skills Training & Development',
      objectivesLink: 'Objectives',
    },
    modal: {
      duration: 'Duration & Format',
      audience: 'Target Audience',
      curriculum: 'Core Applied Modules',
      enroll: 'Enroll in This Track',
      close: 'Close',
    },
  },
} as const;
