// Phonetic Latin -> Gujarati / Devanagari transliterator for dynamic DB strings
// (owner names, reviewer names, area names, addresses) when UI language is 'gu' or 'hi'.

const INDIC_SCRIPT_RE = /[\u0900-\u097F\u0A80-\u0AFF]/;

const EXACT_WORDS = {
  gu: {
    // Common names & titles
    isha: 'ઈશા',
    rahul: 'રાહુલ',
    rajesh: 'રાજેશ',
    ramesh: 'રમેશ',
    suresh: 'સુરેશ',
    mahesh: 'મહેશ',
    naresh: 'નરેશ',
    paresh: 'પરેશ',
    hitesh: 'હિતેશ',
    jignesh: 'જિગ્નેશ',
    kiran: 'કિરણ',
    karan: 'કરણ',
    arjun: 'અર્જુન',
    amit: 'અમિત',
    ankit: 'અંકિત',
    vijay: 'વિજય',
    sanjay: 'સંજય',
    ajay: 'અજય',
    manish: 'મનીષ',
    ashish: 'આશિષ',
    nitin: 'નિતિન',
    sachin: 'સચિન',
    vikram: 'વિક્રમ',
    deepak: 'દીપક',
    prakash: 'પ્રકાશ',
    ravi: 'રવિ',
    priya: 'પ્રિયા',
    neha: 'નેહા',
    pooja: 'પૂજા',
    anjali: 'અંજલિ',
    kavita: 'કવિતા',
    patel: 'પટેલ',
    shah: 'શાહ',
    desai: 'દેસાઈ',
    mehta: 'મહેતા',
    modi: 'મોદી',
    sharma: 'શર્મા',
    singh: 'સિંહ',
    kumar: 'કુમાર',
    bhai: 'ભાઈ',
    ben: 'બેન',
    happy: 'હેપ્પી',
    tempowala: 'ટેમ્પોવાલા',
    customer: 'ગ્રાહક',
    tempo: 'ટેમ્પો',
    owner: 'માલિક',
    traveller: 'ટ્રાવેલર',
    shipping: 'શિપિંગ',
    porter: 'પોર્ટર',
    house: 'ઘર',
    shifting: 'શિફ્ટિંગ',
    testing: 'ટેસ્ટિંગ',
    commercial: 'ધંધાકીય',
    goods: 'માલસામાન',
    luggage: 'સામાન',
    parcel: 'પાર્સલ',
    passenger: 'મુસાફર',
    tour: 'પ્રવાસ',
    picnic: 'પિકનિક',
    bus: 'બસ',
    // Surat & Gujarat places / address terms
    surat: 'સુરત',
    suart: 'સુરત',
    gujarat: 'ગુજરાત',
    india: 'ભારત',
    adajan: 'અડાજણ',
    udhna: 'ઉધના',
    varachha: 'વરાછા',
    nanavaracha: 'નાનાવરાછા',
    nanavarachha: 'નાનાવરાછા',
    motavarachha: 'મોટાવરાછા',
    katargam: 'કતારગામ',
    vesu: 'વેસુ',
    piplod: 'પિપલોદ',
    pal: 'પાલ',
    althan: 'અલથાણ',
    dindoli: 'ડિંડોલી',
    pandesara: 'પાંડેસરા',
    citylight: 'સિટીલાઈટ',
    bhatar: 'ભટાર',
    athwa: 'અઠવા',
    majura: 'મજુરા',
    rander: 'રાંદેર',
    jahangirpura: 'જહાંગીરપુરા',
    amroli: 'અમરોલી',
    kapodra: 'કાપોદ્રા',
    hirabaug: 'હીરાબાગ',
    sarthana: 'સરથાણા',
    kamrej: 'કામરેજ',
    olpad: 'ઓલપાડ',
    bardoli: 'બારડોલી',
    navsari: 'નવસારી',
    bhestan: 'ભેસ્તાન',
    taluka: 'તાલુકો',
    district: 'જિલ્લો',
    road: 'રોડ',
    street: 'શેરી',
    lane: 'ગલી',
    circle: 'સર્કલ',
    char: 'ચાર',
    rasta: 'રસ્તા',
    near: 'પાસે',
    opp: 'સામે',
    opposite: 'સામે',
    society: 'સોસાયટી',
    nagar: 'નગર',
    park: 'પાર્ક',
    industrial: 'ઇન્ડસ્ટ્રિયલ',
    estate: 'એસ્ટેટ',
    zone: 'ઝોન',
    area: 'વિસ્તાર',
    main: 'મેઈન',
    market: 'માર્કેટ',
    station: 'સ્ટેશન',
    gate: 'ગેટ',
    darwaja: 'દરવાજા',
    bridge: 'બ્રિજ',
    canal: 'કેનાલ',
    ring: 'રિંગ',
    highway: 'હાઈવે',
  },
  hi: {
    isha: 'ईशा',
    rahul: 'राहुल',
    rajesh: 'राजेश',
    ramesh: 'रमेश',
    suresh: 'सुरेश',
    mahesh: 'महेश',
    naresh: 'नरेश',
    paresh: 'परेश',
    hitesh: 'हितेश',
    jignesh: 'जिग्नेश',
    kiran: 'किरण',
    karan: 'करण',
    arjun: 'अर्जुन',
    amit: 'अमित',
    ankit: 'अंकित',
    vijay: 'विजय',
    sanjay: 'संजय',
    ajay: 'अजय',
    manish: 'मनीष',
    ashish: 'आशीष',
    nitin: 'नितिन',
    sachin: 'सचिन',
    vikram: 'विक्रम',
    deepak: 'दीपक',
    prakash: 'प्रकाश',
    ravi: 'रवि',
    priya: 'प्रिया',
    neha: 'नेहा',
    pooja: 'पूजा',
    anjali: 'अंजलि',
    kavita: 'कविता',
    patel: 'पटेल',
    shah: 'शाह',
    desai: 'देसाई',
    mehta: 'मेहता',
    modi: 'मोदी',
    sharma: 'शर्मा',
    singh: 'सिंह',
    kumar: 'कुमार',
    bhai: 'भाई',
    ben: 'बेन',
    happy: 'हैप्पी',
    tempowala: 'टेम्पोवाला',
    customer: 'ग्राहक',
    tempo: 'टेम्पो',
    owner: 'मालिक',
    traveller: 'ट्रैवलर',
    shipping: 'शिपिंग',
    porter: 'पोर्टर',
    house: 'घर',
    shifting: 'शिफ्टिंग',
    testing: 'टेस्टिंग',
    commercial: 'कमर्शियल',
    goods: 'सामान',
    luggage: 'लगेज',
    parcel: 'पार्सल',
    passenger: 'यात्री',
    tour: 'टूर',
    picnic: 'पिकनिक',
    bus: 'बस',
    surat: 'सूरत',
    suart: 'सूरत',
    gujarat: 'गुजरात',
    india: 'भारत',
    adajan: 'अडाजण',
    udhna: 'उधना',
    varachha: 'वराछा',
    nanavaracha: 'नानावराछा',
    nanavarachha: 'नानावराछा',
    motavarachha: 'मोटावराछा',
    katargam: 'कतारगाम',
    vesu: 'वेसु',
    piplod: 'पिपलोद',
    pal: 'पाल',
    althan: 'अलथाण',
    dindoli: 'डिंडोली',
    pandesara: 'पांडेसरा',
    citylight: 'सिटीलाइट',
    bhatar: 'भटार',
    athwa: 'अठवा',
    majura: 'मजुरा',
    rander: 'रांदेर',
    jahangirpura: 'जहांगीरपुरा',
    amroli: 'अमरोली',
    kapodra: 'कापोदरा',
    hirabaug: 'हीराबाग',
    sarthana: 'सरथाणा',
    kamrej: 'कामरेज',
    olpad: 'ओलपाड',
    bardoli: 'बारडोली',
    navsari: 'नवसारी',
    bhestan: 'भेस्तान',
    taluka: 'तालुका',
    district: 'जिला',
    road: 'रोड',
    street: 'स्ट्रीट',
    lane: 'गली',
    circle: 'सर्कल',
    char: 'चार',
    rasta: 'रास्ता',
    near: 'पास',
    opp: 'सामने',
    opposite: 'सामने',
    society: 'सोसाइटी',
    nagar: 'नगर',
    park: 'पार्क',
    industrial: 'इंडस्ट्रियल',
    estate: 'एस्टेट',
    zone: 'जोन',
    area: 'क्षेत्र',
    main: 'मेन',
    market: 'मार्केट',
    station: 'स्टेशन',
    gate: 'गेट',
    darwaja: 'दरवाजा',
    bridge: 'ब्रिज',
    canal: 'कैनाल',
    ring: 'रिंग',
    highway: 'हाईवे',
  },
};

const CHAR_MAP = {
  gu: {
    halant: '્',
    vowels: {
      aa: 'આ',
      ai: 'ઐ',
      au: 'ઔ',
      ou: 'ઔ',
      ee: 'ઈ',
      ii: 'ઈ',
      oo: 'ઊ',
      uu: 'ઊ',
      a: 'અ',
      i: 'ઇ',
      u: 'ઉ',
      e: 'એ',
      o: 'ઓ',
    },
    matras: {
      aa: 'ા',
      ai: 'ૈ',
      au: 'ૌ',
      ou: 'ૌ',
      ee: 'ી',
      ii: 'ી',
      oo: 'ૂ',
      uu: 'ૂ',
      a: '',
      i: 'િ',
      u: 'ુ',
      e: 'ે',
      o: 'ો',
    },
    consonants: {
      chh: 'છ',
      ksh: 'ક્ષ',
      gya: 'જ્ઞ',
      dny: 'જ્ઞ',
      shh: 'ષ',
      kh: 'ખ',
      gh: 'ઘ',
      ch: 'ચ',
      jh: 'ઝ',
      th: 'થ',
      dh: 'ધ',
      ph: 'ફ',
      bh: 'ભ',
      sh: 'શ',
      ng: 'ંગ',
      k: 'ક',
      g: 'ગ',
      c: 'ક',
      j: 'જ',
      t: 'ત',
      d: 'દ',
      n: 'ન',
      p: 'પ',
      f: 'ફ',
      b: 'બ',
      m: 'મ',
      y: 'ય',
      r: 'ર',
      l: 'લ',
      v: 'વ',
      w: 'વ',
      s: 'સ',
      h: 'હ',
      z: 'ઝ',
      q: 'ક',
      x: 'ક્સ',
    },
  },
  hi: {
    halant: '्',
    vowels: {
      aa: 'आ',
      ai: 'ऐ',
      au: 'औ',
      ou: 'औ',
      ee: 'ई',
      ii: 'ई',
      oo: 'ऊ',
      uu: 'ऊ',
      a: 'अ',
      i: 'इ',
      u: 'उ',
      e: 'ए',
      o: 'ओ',
    },
    matras: {
      aa: 'ा',
      ai: 'ै',
      au: 'ौ',
      ou: 'ौ',
      ee: 'ी',
      ii: 'ी',
      oo: 'ू',
      uu: 'ू',
      a: '',
      i: 'ि',
      u: 'ु',
      e: 'े',
      o: 'ो',
    },
    consonants: {
      chh: 'छ',
      ksh: 'क्ष',
      gya: 'ज्ञ',
      dny: 'ज्ञ',
      shh: 'ष',
      kh: 'ख',
      gh: 'घ',
      ch: 'च',
      jh: 'झ',
      th: 'थ',
      dh: 'ध',
      ph: 'फ',
      bh: 'भ',
      sh: 'श',
      ng: 'ंग',
      k: 'क',
      g: 'ग',
      c: 'क',
      j: 'ज',
      t: 'त',
      d: 'द',
      n: 'न',
      p: 'प',
      f: 'फ',
      b: 'ब',
      m: 'म',
      y: 'य',
      r: 'र',
      l: 'ल',
      v: 'व',
      w: 'व',
      s: 'स',
      h: 'ह',
      z: 'ज़',
      q: 'क',
      x: 'क्स',
    },
  },
};

const VOWEL_KEYS = ['aa', 'ai', 'au', 'ou', 'ee', 'ii', 'oo', 'uu', 'a', 'i', 'u', 'e', 'o'];
const CONS_KEYS = [
  'chh', 'ksh', 'gya', 'dny', 'shh',
  'kh', 'gh', 'ch', 'jh', 'th', 'dh', 'ph', 'bh', 'sh', 'ng',
  'k', 'g', 'c', 'j', 't', 'd', 'n', 'p', 'f', 'b', 'm', 'y', 'r', 'l', 'v', 'w', 's', 'h', 'z', 'q', 'x',
];

function matchPrefix(str, idx, keys) {
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (str.startsWith(k, idx)) return k;
  }
  return null;
}

function transliterateWord(word, lang) {
  const lower = word.toLowerCase();
  const dict = EXACT_WORDS[lang];
  if (dict && dict[lower]) return dict[lower];

  // Handle common Gujarati/Hindi name suffixes cleanly (e.g. Rameshbhai -> રમેશભાઈ)
  for (const suffix of ['bhai', 'ben', 'kumar']) {
    if (lower.length > suffix.length + 2 && lower.endsWith(suffix)) {
      const stem = lower.slice(0, -suffix.length);
      return transliterateWord(stem, lang) + (dict?.[suffix] || transliterateWord(suffix, lang));
    }
  }

  // Keep short all-caps acronyms (like RTO, UPI, AC) or single letters untouched if uppercase
  if (word.length <= 3 && word === word.toUpperCase() && /^[A-Z]+$/.test(word)) {
    return word;
  }

  const map = CHAR_MAP[lang];
  if (!map) return word;

  let out = '';
  let i = 0;

  while (i < lower.length) {
    const consKey = matchPrefix(lower, i, CONS_KEYS);
    if (consKey) {
      out += map.consonants[consKey];
      i += consKey.length;

      // Trailing 'a' at end of Indian names (like isha, priya, varachha) is long 'ા'/'ा'
      const vowelKey = matchPrefix(lower, i, VOWEL_KEYS);
      if (vowelKey) {
        if (vowelKey === 'a' && i + 1 === lower.length && lower.length > 2) {
          out += map.matras.aa;
        } else {
          out += map.matras[vowelKey];
        }
        i += vowelKey.length;
      } else if (i < lower.length) {
        // Consonant followed directly by another consonant
        out += map.halant;
      }
      continue;
    }

    const vowelKey = matchPrefix(lower, i, VOWEL_KEYS);
    if (vowelKey) {
      out += map.vowels[vowelKey];
      i += vowelKey.length;
      continue;
    }

    out += lower[i];
    i += 1;
  }

  return out;
}

/**
 * Transliterates Latin text (e.g., owner names, area names, addresses) into Gujarati or Hindi script
 * when `lang` is 'gu' or 'hi'. Leaves numbers, emails, URLs, and vehicle plates untouched.
 */
export function localizeDynamicText(text, lang) {
  if (!text || typeof text !== 'string') return text || '';
  const code = (lang || 'en').split('-')[0].toLowerCase();
  if (code !== 'gu' && code !== 'hi') return text;
  if (INDIC_SCRIPT_RE.test(text)) return text;
  if (text.includes('@') || /^https?:\/\//i.test(text.trim())) return text;

  // Replace pure alphabetic words while skipping alphanumeric codes like GJ05AB1234
  return text.replace(/[A-Za-z0-9]+/g, (token) => {
    if (/\d/.test(token)) return token;
    return transliterateWord(token, code);
  });
}

const SAMPLE_REVIEW_TRANSLATIONS = {
  gu: {
    'on-time pickup in adajan and very reasonable rate for 1bhk shifting.':
      'અડાજણમાં ટાઈમસર પિકઅપ ને 1BHK ઘર ફેરબદલી માટે સાવ વાજબી ભાડું મળ્યું.',
    'great 26-seater tempo for our community picnic. sound system and seating were top notch.':
      'અમારા સમાજની પિકનિક માટે મસ્ત 26-સીટર ટેમ્પો મળ્યો. સાઉન્ડ સિસ્ટમ ને બેઠક એકદમ જોરદાર હતી.',
    'smooth ahmedabad to surat transport with timely delivery.':
      'અમદાવાદથી સુરત માલસામાનની હેરફેર એકદમ સરસ ને ટાઈમસર ડિલિવરી થઈ.',
    'closed 12 ft container kept our furniture completely safe from dust.':
      'બંધ 12 ફૂટ કન્ટેનરમાં અમારું ફર્નિચર ધૂળથી સાવ સલામત રહ્યું.',
    'very clean 17-seater tempo traveller for our family saputara weekend trip.':
      'અમારા પરિવારના સાપુતારા પ્રવાસ માટે એકદમ ચોખ્ખો 17-સીટર ટેમ્પો ટ્રાવેલર મળ્યો.',
    'quick textile delivery in varachha, driver was polite and careful.':
      'વરાછામાં કપડાંની ઝટપટ ડિલિવરી થઈ, ડ્રાઈવર ભાઈ સ્વભાવે સાવ ભલા ને ધ્યાન રાખનારા હતા.',
  },
  hi: {
    'on-time pickup in adajan and very reasonable rate for 1bhk shifting.':
      'अडाजण में समय पर पिकअप और 1BHK शिफ्टिंग के लिए बहुत ही वाजिब किराया।',
    'great 26-seater tempo for our community picnic. sound system and seating were top notch.':
      'हमारी कम्युनिटी पिकनिक के लिए शानदार 26-सीटर टेम्पो। साउंड सिस्टम और सीटिंग बेहतरीन थे।',
    'smooth ahmedabad to surat transport with timely delivery.':
      'अहमदाबाद से सूरत तक समय पर डिलीवरी के साथ बहुत बढ़िया ट्रांसपोर्ट सेवा।',
    'closed 12 ft container kept our furniture completely safe from dust.':
      'बंद 12 फीट कंटेनर ने हमारे फर्नीचर को धूल से पूरी तरह सुरक्षित रखा।',
    'very clean 17-seater tempo traveller for our family saputara weekend trip.':
      'हमारे परिवार की सापुतारा वीकेंड ट्रिप के लिए बहुत साफ-सुथरा 17-सीटर टेम्पो ट्रैवलर।',
    'quick textile delivery in varachha, driver was polite and careful.':
      'वराछा में कपड़ों की तेज डिलीवरी, ड्राइवर बहुत विनम्र और सावधान थे।',
  },
};

export function translateReviewComment(comment, lang) {
  if (!comment || typeof comment !== 'string') return comment || '';
  const code = (lang || 'en').split('-')[0].toLowerCase();
  if (code !== 'gu' && code !== 'hi') return comment;
  const normalized = comment.trim().toLowerCase();
  const mapped = SAMPLE_REVIEW_TRANSLATIONS[code]?.[normalized];
  if (mapped) return mapped;
  return localizeDynamicText(comment, code);
}
