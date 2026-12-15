import { SUPPORTED_LANGUAGES } from "@/config/brand";

export type SupportedLangCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export interface UiCopy {
  trustBar: {
    residency: string;
    zeroTraining: string;
    ethicsNote: string;
  };
  nav: {
    whatWeDo: string;
    whoWeHelp: string;
    howCreditsWork: string;
    trustAndPrivacy: string;
    signIn: string;
    myWorkspace: string;
    creditsLabel: string;
  };
  hero: {
    badge: string;
    ctaWorkspace: string;
    ctaRegister: string;
    ctaExplore: string;
  };
  workspace: {
    privateBanner: string;
    signOut: string;
    availableCredits: string;
    tabs: {
      workbench: string;
      bitemporal: string;
      flywheel: string;
      credits: string;
      trust: string;
    };
    bitemporalTitle: string;
    bitemporalSubtitle: string;
    bitemporalLookupBtn: string;
  };
}

const EN_COPY: UiCopy = {
  trustBar: {
    residency: "Private & Stored in India",
    zeroTraining: "Your Files Never Train AI",
    ethicsNote: "Verified Legal & Tax Calculations · Unbiased Professional Directory",
  },
  nav: {
    whatWeDo: "What We Do",
    whoWeHelp: "Who We Help",
    howCreditsWork: "How Credits Work",
    trustAndPrivacy: "Trust & Privacy",
    signIn: "Sign In",
    myWorkspace: "My Workspace",
    creditsLabel: "Credits",
  },
  hero: {
    badge: "One Legal, Tax & Compliance Companion for All",
    ctaWorkspace: "Go to My Workspace",
    ctaRegister: "Get Started Free",
    ctaExplore: "Explore Who We Help",
  },
  workspace: {
    privateBanner: "Private Workspace · Stored securely in India",
    signOut: "Sign Out",
    availableCredits: "Available Credits",
    tabs: {
      workbench: "Service Workbenches",
      bitemporal: "Historical Law Lookup",
      flywheel: "Request a Topic",
      credits: "Credits & Invites",
      trust: "Privacy & Activity",
    },
    bitemporalTitle: "Check What the Law Said on Any Past Date",
    bitemporalSubtitle:
      "Compare the incident/tax period date (Valid Time) and what our knowledge base held as of any audit date (System Time)—including retrospective amendments and precedent validity.",
    bitemporalLookupBtn: "Look Up Applicable Law",
  },
};

export const UI_COPY: Record<SupportedLangCode, UiCopy> = {
  en: EN_COPY,
  hi: {
    trustBar: {
      residency: "भारत में निजी और सुरक्षित संग्रहण",
      zeroTraining: "आपकी फ़ाइलें कभी AI प्रशिक्षण में नहीं जातीं",
      ethicsNote: "सत्यापित कानूनी और कर गणना · निष्पक्ष पेशेवर निर्देशिका",
    },
    nav: {
      whatWeDo: "हम क्या करते हैं",
      whoWeHelp: "हम किसकी मदद करते हैं",
      howCreditsWork: "क्रेडिट कैसे काम करते हैं",
      trustAndPrivacy: "विश्वास और गोपनीयता",
      signIn: "साइन इन",
      myWorkspace: "मेरा कार्यक्षेत्र",
      creditsLabel: "क्रेडिट",
    },
    hero: {
      badge: "सभी के लिए एक कानूनी, कर और अनुपालन साथी",
      ctaWorkspace: "मेरे कार्यक्षेत्र पर जाएं",
      ctaRegister: "मुफ़्त शुरू करें",
      ctaExplore: "जानें हम किसकी मदद करते हैं",
    },
    workspace: {
      privateBanner: "निजी कार्यक्षेत्र · भारत में सुरक्षित रूप से संग्रहीत",
      signOut: "साइन आउट",
      availableCredits: "उपलब्ध क्रेडिट",
      tabs: {
        workbench: "सेवा कार्यक्षेत्र",
        bitemporal: "ऐतिहासिक कानून खोज",
        flywheel: "नया विषय सुझाएं",
        credits: "क्रेडिट और आमंत्रण",
        trust: "गोपनीयता और गतिविधि",
      },
      bitemporalTitle: "किसी भी पिछली तारीख पर लागू कानून जांचें",
      bitemporalSubtitle:
        "घटना/कर अवधि की तारीख (Valid Time) और किसी भी ऑडिट तारीख (System Time) पर कानून, दरें और न्यायिक स्थिति देखें।",
      bitemporalLookupBtn: "लागू कानून देखें",
    },
  },
  te: {
    trustBar: {
      residency: "భారతదేశంలో ప్రైవేట్‌గా భద్రపరచబడింది",
      zeroTraining: "మీ ఫైళ్లను AI శిక్షణకు ఎప్పుడూ ఉపయోగించరు",
      ethicsNote: "నిర్ధారిత చట్టపరమైన & పన్ను గణనలు · నిష్పక్షపాత నిపుణుల జాబితా",
    },
    nav: {
      whatWeDo: "మేము ఏమి చేస్తాము",
      whoWeHelp: "ఎవరికి సహాయం చేస్తాము",
      howCreditsWork: "క్రెడిట్లు ఎలా పనిచేస్తాయి",
      trustAndPrivacy: "నమ్మకం & గోప్యత",
      signIn: "సైన్ ఇన్",
      myWorkspace: "నా వర్క్‌స్పేస్",
      creditsLabel: "క్రెడిట్లు",
    },
    hero: {
      badge: "అందరి కోసం ఒకే న్యాయ, పన్ను & నిబంధనల సహాయకుడు",
      ctaWorkspace: "నా వర్క్‌స్పేస్‌కు వెళ్లండి",
      ctaRegister: "ఉచితంగా ప్రారంభించండి",
      ctaExplore: "సేవలను చూడండి",
    },
    workspace: {
      privateBanner: "ప్రైవేట్ వర్క్‌స్పేస్ · భారతదేశంలో సురక్షితంగా భద్రపరచబడింది",
      signOut: "సైన్ అవుట్",
      availableCredits: "అందుబాటులో ఉన్న క్రెడిట్లు",
      tabs: {
        workbench: "సేవా వర్క్‌బెంచ్‌లు",
        bitemporal: "పాత తేదీ చట్టం శోధన",
        flywheel: "కొత్త అంశం అభ్యర్థించండి",
        credits: "క్రెడిట్లు & ఆహ్వానాలు",
        trust: "గోప్యత & కార్యాచరణ",
      },
      bitemporalTitle: "ఏదైనా గత తేదీలో అమల్లో ఉన్న చట్టాన్ని తనిఖీ చేయండి",
      bitemporalSubtitle:
        "సంఘటన తేదీ (Valid Time) మరియు ఆడిట్ తేదీ (System Time) ప్రకారం చట్టాలు, రుసుములు మరియు తీర్పుల స్థితిని చూడండి.",
      bitemporalLookupBtn: "అమల్లో ఉన్న చట్టం చూడండి",
    },
  },
  ta: {
    trustBar: {
      residency: "இந்தியாவில் தனிப்பட்ட முறையில் சேமிக்கப்படுகிறது",
      zeroTraining: "உங்கள் கோப்புகள் AI பயிற்சிக்கு பயன்படுத்தப்படாது",
      ethicsNote: "சரிபார்க்கப்பட்ட சட்ட & வரி கணக்கீடுகள் · நடுநிலையான வல்லுநர் பட்டியல்",
    },
    nav: {
      whatWeDo: "நாங்கள் செய்வது",
      whoWeHelp: "யாருக்கு உதவுகிறோம்",
      howCreditsWork: "கிரெடிட்கள் எவ்வாறு செயல்படுகின்றன",
      trustAndPrivacy: "நம்பிக்கை & தனியுரிமை",
      signIn: "உள்நுழைக",
      myWorkspace: "என் பணியிடம்",
      creditsLabel: "கிரெடிட்கள்",
    },
    hero: {
      badge: "அனைவருக்குமான ஒரே சட்ட, வரி & இணக்கத் துணை",
      ctaWorkspace: "என் பணியிடத்திற்குச் செல்லவும்",
      ctaRegister: "இலவசமாகத் தொடங்குங்கள்",
      ctaExplore: "சேவைகளைப் பார்க்கவும்",
    },
    workspace: {
      privateBanner: "தனிப்பட்ட பணியிடம் · இந்தியாவில் பாதுகாப்பாக சேமிக்கப்பட்டது",
      signOut: "வெளியேறு",
      availableCredits: "கிடைக்கும் கிரெடிட்கள்",
      tabs: {
        workbench: "சேவைப் பணியிடங்கள்",
        bitemporal: "கடந்தகால சட்டத் தேடல்",
        flywheel: "புதிய தலைப்பைக் கோருங்கள்",
        credits: "கிரெடிட்கள் & அழைப்புகள்",
        trust: "தனியுரிமை & செயல்பாடு",
      },
      bitemporalTitle: "கடந்த எந்தத் தேதியிலும் இருந்த சட்டத்தைச் சரிபார்க்கவும்",
      bitemporalSubtitle:
        "நிகழ்வு தேதி (Valid Time) மற்றும் தணிக்கை தேதி (System Time) அடிப்படையில் சட்டங்கள் மற்றும் தீர்ப்பு நிலைகளைப் பார்க்கவும்.",
      bitemporalLookupBtn: "பொருந்தும் சட்டத்தைத் தேடு",
    },
  },
  mr: {
    trustBar: {
      residency: "भारतात खाजगी व सुरक्षित संग्रहित",
      zeroTraining: "तुमच्या फायली AI प्रशिक्षणासाठी वापरल्या जात नाहीत",
      ethicsNote: "पडताळलेली कायदेशीर व कर गणना · नि:पक्षपाती तज्ञ निर्देशिका",
    },
    nav: {
      whatWeDo: "आम्ही काय करतो",
      whoWeHelp: "आम्ही कोणाला मदत करतो",
      howCreditsWork: "क्रेडिट्स कसे काम करतात",
      trustAndPrivacy: "विश्वास आणि गोपनीयता",
      signIn: "साइन इन",
      myWorkspace: "माझे कार्यक्षेत्र",
      creditsLabel: "क्रेडिट्स",
    },
    hero: {
      badge: "सर्वांसाठी एक कायदा, कर आणि अनुपालन सहकारी",
      ctaWorkspace: "माझ्या कार्यक्षेत्रावर जा",
      ctaRegister: "मोफत सुरू करा",
      ctaExplore: "आम्ही कोणाला मदत करतो ते पहा",
    },
    workspace: {
      privateBanner: "खाजगी कार्यक्षेत्र · भारतात सुरक्षित संग्रहित",
      signOut: "साइन आउट",
      availableCredits: "उपलब्ध क्रेडिट्स",
      tabs: {
        workbench: "सेवा कार्यक्षेत्र",
        bitemporal: "ऐतिहासिक कायदा तपासणी",
        flywheel: "नवीन विषय सुचवा",
        credits: "क्रेडिट्स आणि आमंत्रणे",
        trust: "गोपनीयता आणि क्रियाकलाप",
      },
      bitemporalTitle: "कोणत्याही मागील तारखेला लागू असलेला कायदा तपासा",
      bitemporalSubtitle:
        "घटनेची तारीख (Valid Time) आणि पडताळणी तारीख (System Time) नुसार कायदे, दर आणि न्यायालयीन स्थिती पहा.",
      bitemporalLookupBtn: "लागू कायदा पहा",
    },
  },
  bn: {
    trustBar: {
      residency: "ভারতে ব্যক্তিগত ও সুরক্ষিতভাবে সংরক্ষিত",
      zeroTraining: "আপনার ফাইল কখনোই AI প্রশিক্ষণে ব্যবহৃত হয় না",
      ethicsNote: "যাচাইকৃত আইনি ও কর গণনা · নিরপেক্ষ পেশাদার তালিকা",
    },
    nav: {
      whatWeDo: "আমরা কী করি",
      whoWeHelp: "কাদের সাহায্য করি",
      howCreditsWork: "ক্রেডিট কীভাবে কাজ করে",
      trustAndPrivacy: "আস্থা ও গোপনীয়তা",
      signIn: "সাইন ইন",
      myWorkspace: "আমার ওয়ার্কস্পেস",
      creditsLabel: "ক্রেডিট",
    },
    hero: {
      badge: "সবার জন্য এক আইনি, কর ও কমপ্লায়েন্স সহায়ক",
      ctaWorkspace: "আমার ওয়ার্কস্পেসে যান",
      ctaRegister: "বিনামূল্যে শুরু করুন",
      ctaExplore: "কারা সুবিধা পাবেন দেখুন",
    },
    workspace: {
      privateBanner: "ব্যক্তিগত ওয়ার্কস্পেস · ভারতে সুরক্ষিতভাবে সংরক্ষিত",
      signOut: "সাইন আউট",
      availableCredits: "উপলব্ধ ক্রেডিট",
      tabs: {
        workbench: "পরিষেবা ওয়ার্কবেঞ্চ",
        bitemporal: "পুরনো তারিখের আইন অনুসন্ধান",
        flywheel: "নতুন বিষয় অনুরোধ করুন",
        credits: "ক্রেডিট ও আমন্ত্রণ",
        trust: "গোপনীয়তা ও কার্যকলাপ",
      },
      bitemporalTitle: "যেকোনো অতীত তারিখে প্রযোজ্য আইন দেখুন",
      bitemporalSubtitle:
        "ঘটনার তারিখ (Valid Time) ও অডিট তারিখ (System Time) অনুযায়ী আইন, হার এবং মামলার অবস্থান দেখুন।",
      bitemporalLookupBtn: "প্রযোজ্য আইন দেখুন",
    },
  },
  gu: {
    trustBar: {
      residency: "ભારતમાં ખાનગી અને સુરક્ષિત સંગ્રહ",
      zeroTraining: "તમારી ફાઇલો ક્યારેય AI તાલીમ માટે વપરાતી નથી",
      ethicsNote: "ચકાસાયેલ કાયદાકીય અને કર ગણતરીઓ · નિષ્પક્ષ વ્યાવસાયિક સૂચિ",
    },
    nav: {
      whatWeDo: "અમે શું કરીએ છીએ",
      whoWeHelp: "અમે કોને મદદ કરીએ છીએ",
      howCreditsWork: "ક્રેડિટ્સ કેવી રીતે કામ કરે છે",
      trustAndPrivacy: "વિશ્વાસ અને ગોપનીયતા",
      signIn: "સાઇન ઇન",
      myWorkspace: "મારું વર્કસ્પેસ",
      creditsLabel: "ક્રેડિટ્સ",
    },
    hero: {
      badge: "સૌ માટે એક કાયદાકીય, કર અને અનુપાલન સાથી",
      ctaWorkspace: "મારા વર્કસ્પેસ પર જાઓ",
      ctaRegister: "મફતમાં શરૂ કરો",
      ctaExplore: "અમે કોને મદદ કરીએ છીએ તે જુઓ",
    },
    workspace: {
      privateBanner: "ખાનગી વર્કસ્પેસ · ભારતમાં સુરક્ષિત રીતે સંગ્રહિત",
      signOut: "સાઇન આઉટ",
      availableCredits: "ઉપલબ્ધ ક્રેડિટ્સ",
      tabs: {
        workbench: "સેવા વર્કબેન્ચ",
        bitemporal: "ઐતિહાસિક કાયદાની તપાસ",
        flywheel: "નવો વિષય વિનંતી કરો",
        credits: "ક્રેડિટ્સ અને આમંત્રણો",
        trust: "ગોપનીયતા અને પ્રવૃત્તિ",
      },
      bitemporalTitle: "કોઈપણ ભૂતકાળની તારીખે લાગુ કાયદો તપાસો",
      bitemporalSubtitle:
        "ઘટના તારીખ (Valid Time) અને ઓડિટ તારીખ (System Time) મુજબ કાયદા, દરો અને ચુકાદાની સ્થિતિ જુઓ.",
      bitemporalLookupBtn: "લાગુ કાયદો જુઓ",
    },
  },
  kn: {
    trustBar: {
      residency: "ಭಾರತದಲ್ಲಿ ಖಾಸಗಿಯಾಗಿ ಮತ್ತು ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ",
      zeroTraining: "ನಿಮ್ಮ ಫೈಲ್‌ಗಳನ್ನು AI ತರಬೇತಿಗೆ ಎಂದಿಗೂ ಬಳಸಲಾಗುವುದಿಲ್ಲ",
      ethicsNote: "ಪರಿಶೀಲಿಸಿದ ಕಾನೂನು ಮತ್ತು ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ · ನಿಷ್ಪಕ್ಷಪಾತ ತಜ್ಞರ ಪಟ್ಟಿ",
    },
    nav: {
      whatWeDo: "ನಾವು ಏನು ಮಾಡುತ್ತೇವೆ",
      whoWeHelp: "ನಾವು ಯಾರಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇವೆ",
      howCreditsWork: "ಕ್ರೆಡಿಟ್‌ಗಳು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ",
      trustAndPrivacy: "ನಂಬಿಕೆ ಮತ್ತು ಗೌಪ್ಯತೆ",
      signIn: "ಸೈನ್ ಇನ್",
      myWorkspace: "ನನ್ನ ವರ್ಕ್‌ಸ್ಪೇಸ್",
      creditsLabel: "ಕ್ರೆಡಿಟ್‌ಗಳು",
    },
    hero: {
      badge: "ಎಲ್ಲರಿಗೂ ಒಂದೇ ಕಾನೂನು, ತೆರಿಗೆ ಮತ್ತು ಅನುಸರಣಾ ಸಹಾಯಕ",
      ctaWorkspace: "ನನ್ನ ವರ್ಕ್‌ಸ್ಪೇಸ್‌ಗೆ ಹೋಗಿ",
      ctaRegister: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
      ctaExplore: "ಸೇವೆಗಳನ್ನು ನೋಡಿ",
    },
    workspace: {
      privateBanner: "ಖಾಸಗಿ ವರ್ಕ್‌ಸ್ಪೇಸ್ · ಭಾರತದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ",
      signOut: "ಸೈನ್ ಔಟ್",
      availableCredits: "ಲಭ್ಯವಿರುವ ಕ್ರೆಡಿಟ್‌ಗಳು",
      tabs: {
        workbench: "ಸೇವಾ ವರ್ಕ್‌ಬೆಂಚ್‌ಗಳು",
        bitemporal: "ಹಳೆಯ ದಿನಾಂಕದ ಕಾನೂನು ಹುಡುಕಾಟ",
        flywheel: "ಹೊಸ ವಿಷಯ ವಿನಂತಿಸಿ",
        credits: "ಕ್ರೆಡಿಟ್‌ಗಳು ಮತ್ತು ಆಹ್ವಾನಗಳು",
        trust: "ಗೌಪ್ಯತೆ ಮತ್ತು ಚಟುವಟಿಕೆ",
      },
      bitemporalTitle: "ಹಿಂದಿನ ಯಾವುದೇ ದಿನಾಂಕದಲ್ಲಿ ಅನ್ವಯವಾಗುವ ಕಾನೂನನ್ನು ಪರಿಶೀಲಿಸಿ",
      bitemporalSubtitle:
        "ಘಟನೆಯ ದಿನಾಂಕ (Valid Time) ಮತ್ತು ಆಡಿಟ್ ದಿನಾಂಕ (System Time) ಆಧಾರದ ಮೇಲೆ ಕಾನೂನು, ದರಗಳು ಮತ್ತು ತೀರ್ಪುಗಳನ್ನು ನೋಡಿ.",
      bitemporalLookupBtn: "ಅನ್ವಯವಾಗುವ ಕಾನೂನು ನೋಡಿ",
    },
  },
  ml: {
    trustBar: {
      residency: "ഇന്ത്യയിൽ സ്വകാര്യവും സുരക്ഷിതവുമായി സംഭരിച്ചിരിക്കുന്നു",
      zeroTraining: "നിങ്ങളുടെ ഫയലുകൾ ഒരിക്കലും AI പരിശീലനത്തിന് ഉപയോഗിക്കില്ല",
      ethicsNote: "പരിശോധിച്ച നിയമ-നികുതി കണക്കുകൾ · നിഷ്പക്ഷ വിദഗ്ധ ഡയറക്ടറി",
    },
    nav: {
      whatWeDo: "ഞങ്ങൾ ചെയ്യുന്നത്",
      whoWeHelp: "ആരെ സഹായിക്കുന്നു",
      howCreditsWork: "ക്രെഡിറ്റുകൾ എങ്ങനെ പ്രവർത്തിക്കുന്നു",
      trustAndPrivacy: "വിശ്വാസവും സ്വകാര്യതയും",
      signIn: "സൈൻ ഇൻ",
      myWorkspace: "എന്റെ വർക്ക്‌സ്‌പെയ്‌സ്",
      creditsLabel: "ക്രെഡിറ്റുകൾ",
    },
    hero: {
      badge: "എല്ലാവർക്കും ഒരു നിയമ, നികുതി, കംപ്ലയൻസ് സഹായി",
      ctaWorkspace: "എന്റെ വർക്ക്‌സ്‌പെയ്‌സിലേക്ക് പോകുക",
      ctaRegister: "സൗജന്യമായി തുടങ്ങുക",
      ctaExplore: "സേവനങ്ങൾ കാണുക",
    },
    workspace: {
      privateBanner: "സ്വകാര്യ വർക്ക്‌സ്‌പെയ്‌സ് · ഇന്ത്യയിൽ സുരക്ഷിതമായി സംഭരിച്ചിരിക്കുന്നു",
      signOut: "സൈൻ ഔട്ട്",
      availableCredits: "ലഭ്യമായ ക്രെഡിറ്റുകൾ",
      tabs: {
        workbench: "സേവന വർക്ക്‌ബെഞ്ചുകൾ",
        bitemporal: "മുൻകാല നിയമ പരിശോധന",
        flywheel: "പുതിയ വിഷയം അഭ്യർത്ഥിക്കുക",
        credits: "ക്രെഡിറ്റുകളും ക്ഷണങ്ങളും",
        trust: "സ്വകാര്യതയും പ്രവർത്തനവും",
      },
      bitemporalTitle: "മുൻകാലത്തെ ഏതൊരു തീയതിയിലും ബാധകമായ നിയമം പരിശോധിക്കുക",
      bitemporalSubtitle:
        "സംഭവ തീയതിയും (Valid Time) ഓഡിറ്റ് തീയതിയും (System Time) അനുസരിച്ച് നിയമങ്ങളും നിരക്കുകളും കോടതി വിധികളും കാണുക.",
      bitemporalLookupBtn: "ബാധകമായ നിയമം കാണുക",
    },
  },
};

export function isSupportedLanguage(code: string | null | undefined): code is SupportedLangCode {
  if (!code) return false;
  return SUPPORTED_LANGUAGES.some((item) => item.code === code);
}

export function normalizeLanguage(code: string | null | undefined): SupportedLangCode {
  return isSupportedLanguage(code) ? code : "en";
}

export function getUiCopy(code: string | null | undefined): UiCopy {
  return UI_COPY[normalizeLanguage(code)];
}
