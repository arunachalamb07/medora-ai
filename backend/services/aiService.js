import { GoogleGenerativeAI } from '@google/generative-ai';
import { calculateDistanceKm } from '../utils/geo.js';

const EMERGENCY_KEYWORDS = [
  'chest pain', 'heart attack', 'can\'t breathe', 'cannot breathe', 'difficulty breathing',
  'shortness of breath', 'unconscious', 'stroke', 'paralysis', 'severe bleeding', 'bleeding heavily',
  'seizure', 'fits', 'suicide', 'self harm', 'poison', 'anaphylaxis', 'choking',
  'நெஞ்சு வலி', 'மூச்சுத் திணறல்', 'மயக்கம்', 'ரத்தப்போக்கு'
];

const SAFETY_DISCLAIMER_EN =
  'Medical Safety Notice: MEDORA AI provides educational health information only. It is NOT a substitute for a qualified physician, cannot confirm a diagnosis, and cannot prescribe prescription medications. For emergencies in India, call 112 immediately.';

const SAFETY_DISCLAIMER_TA =
  'மருத்துவ பாதுகாப்பு அறிவிப்பு: MEDORA AI பொதுவான சுகாதார தகவல்களை மட்டுமே வழங்குகிறது. இது தகுதிவாய்ந்த மருத்துவரின் ஆலோசனைக்கு மாற்றாகாது. அவசர நிலைக்கு இந்திய அவசர எண் 112-ஐ உடனடியாக அழைக்கவும்.';

const REFERENCE_BIOMARKERS = [
  { key: 'hemoglobin', aliases: ['hemoglobin', 'hb', 'haemoglobin'], unit: 'g/dL', min: 12.0, max: 17.5, rangeText: '12.0 - 17.5 g/dL (adult general)', enNote: 'Oxygen-carrying protein in red blood cells.', taNote: 'இரத்த சிவப்பணுக்களில் உள்ள ஆக்சிஜன் கொண்டு செல்லும் புரதம்.' },
  { key: 'wbc', aliases: ['wbc', 'white blood cell', 'total leukocyte'], unit: 'cells/µL', min: 4000, max: 11000, rangeText: '4,000 - 11,000 cells/µL', enNote: 'Immune cells that help fight infections.', taNote: 'நோய்த்தொற்றை எதிர்த்துப் போராடும் வெள்ளை இரத்த அணுக்கள்.' },
  { key: 'platelets', aliases: ['platelet', 'plt'], unit: 'lakhs/µL', min: 1.5, max: 4.5, rangeText: '1.5 - 4.5 lakhs/µL', enNote: 'Cell fragments essential for blood clotting.', taNote: 'இரத்தம் உறைவதற்கு உதவும் தட்டணுக்கள்.' },
  { key: 'fasting glucose', aliases: ['fasting blood sugar', 'fbs', 'fasting glucose', 'blood glucose'], unit: 'mg/dL', min: 70, max: 99, rangeText: '70 - 99 mg/dL (fasting)', enNote: 'Blood sugar level after an overnight fast.', taNote: 'வெறும் வயிற்றில் இரத்த சர்க்கரை அளவு.' },
  { key: 'hba1c', aliases: ['hba1c', 'glycated hemoglobin'], unit: '%', min: 4.0, max: 5.6, rangeText: '4.0% - 5.6% (normal)', enNote: '3-month average blood sugar indicator.', taNote: 'கடந்த 3 மாத சராசரி இரத்த சர்க்கரை அளவு.' },
  { key: 'total cholesterol', aliases: ['total cholesterol', 'cholesterol'], unit: 'mg/dL', min: 0, max: 200, rangeText: '< 200 mg/dL (desirable)', enNote: 'Combined cholesterol in blood.', taNote: 'இரத்தத்தில் உள்ள மொத்த கொழுப்பின் அளவு.' },
  { key: 'ldl', aliases: ['ldl', 'ldl cholesterol'], unit: 'mg/dL', min: 0, max: 100, rangeText: '< 100 mg/dL (optimal)', enNote: 'Low-density lipoprotein cholesterol.', taNote: 'எல்.டி.எல் கொழுப்பு அளவு.' },
  { key: 'hdl', aliases: ['hdl', 'hdl cholesterol'], unit: 'mg/dL', min: 40, max: 100, rangeText: '> 40 mg/dL', enNote: 'High-density lipoprotein protective cholesterol.', taNote: 'நல்ல கொழுப்பு (HDL) அளவு.' },
  { key: 'triglycerides', aliases: ['triglycerides', 'tg'], unit: 'mg/dL', min: 0, max: 150, rangeText: '< 150 mg/dL', enNote: 'Type of blood lipid/fat.', taNote: 'இரத்தத்தில் உள்ள ட்ரைகிளிசரைடு கொழுப்பு.' },
  { key: 'tsh', aliases: ['tsh', 'thyroid stimulating hormone'], unit: 'mIU/L', min: 0.4, max: 4.2, rangeText: '0.4 - 4.2 mIU/L', enNote: 'Pituitary hormone regulating thyroid gland activity.', taNote: 'தைராய்டு சுரப்பியைக் கட்டுப்படுத்தும் ஹார்மோன்.' },
  { key: 'creatinine', aliases: ['creatinine', 'serum creatinine'], unit: 'mg/dL', min: 0.6, max: 1.3, rangeText: '0.6 - 1.3 mg/dL', enNote: 'Waste product filtered by kidneys.', taNote: 'சிறுநீரக செயல்பாட்டைக் காட்டும் கிரியேட்டினின் அளவு.' },
];

export const detectEmergencyRedFlags = (text = '') => {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw));
};

export async function generateHealthAssistantReply({ message, language = 'en', history = [] }) {
  const isTamil = language === 'ta';
  const isEmergency = detectEmergencyRedFlags(message);

  if (isEmergency) {
    return {
      reply: isTamil
        ? '⚠️ அவசர எச்சரிக்கை: நீங்கள் குறிப்பிட்ட அறிகுறிகள் (நெஞ்சு வலி, மூச்சுத் திணறல், மயக்கம் போன்றவை) அவசர மருத்துவ உதவி தேவைப்படும் நிலையாக இருக்கலாம். உடனடியாக இந்திய அவசர எண் 112-ஐ அழைக்கவும் அல்லது MEDORA Emergency SOS மூலம் அருகிலுள்ள அவசர சிகிச்சை மையத்தை அணுகவும்.'
        : '⚠️ EMERGENCY ALERT: The symptoms you described may indicate a serious medical emergency requiring immediate in-person evaluation. Please call India Emergency Number 112 immediately or activate MEDORA Emergency SOS to locate the nearest emergency hospital.',
      isEmergency: true,
      suggestedDepartment: 'Emergency Medicine Specialist',
      disclaimer: isTamil ? SAFETY_DISCLAIMER_TA : SAFETY_DISCLAIMER_EN,
      mode: 'safety-guardrail',
    };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });
      const systemPrompt = `You are MEDORA AI ASSISTANT, a helpful, empathetic healthcare information assistant.
Language requested: ${isTamil ? 'Tamil (தமிழ்)' : 'English'}.
STRICT SAFETY RULES:
1. Never claim to replace a qualified doctor.
2. Never independently confirm a medical diagnosis.
3. Never prescribe prescription-only medicines or adjust doctor-prescribed dosages.
4. Always identify emergency warning signs and direct users to 112 / emergency care.
5. Help with general health education, medical terminology, hospital department navigation, doctor specializations, and preventive care.
6. End with a brief reminder to consult a qualified physician.`;

      const contextText = history
        .slice(-6)
        .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`)
        .join('\n');

      const result = await model.generateContent(`${systemPrompt}\n\nConversation:\n${contextText}\nUser: ${message}`);
      const replyText = result.response.text();
      return {
        reply: replyText,
        isEmergency: false,
        disclaimer: isTamil ? SAFETY_DISCLAIMER_TA : SAFETY_DISCLAIMER_EN,
        mode: 'gemini-live',
      };
    } catch (err) {
      console.warn('[MEDORA AI] Gemini API fallback triggered:', err.message);
    }
  }

  // Intelligent Bilingual Demo Mode Responder
  const lower = message.toLowerCase();
  let reply = '';
  let suggestedDepartment = 'General Physician';

  if (lower.includes('cardio') || lower.includes('heart') || lower.includes('bp') || lower.includes('pressure') || lower.includes('இதயம்')) {
    suggestedDepartment = 'Cardiologist';
    reply = isTamil
      ? 'இதயம் மற்றும் இரத்த அழுத்தம் தொடர்பான சந்தேகங்களுக்கு **இருதயவியல் நிபுணரை (Cardiologist)** அணுகுவது சிறந்தது. வழக்கமான இரத்த அழுத்த கண்காணிப்பு, ECG மற்றும் கொழுப்பு பரிசோதனைகள் குறித்து உங்கள் மருத்துவரிடம் ஆலோசிக்கலாம். MEDORA-வின் "Find Doctors" பகுதியில் இருதயவியல் நிபுணர்களைத் தேடலாம்.'
      : 'For heart health or blood pressure questions, consulting a **Cardiologist** or **General Physician** is recommended. Routine checks often include blood pressure tracking, ECG, and lipid profiles discussed with your clinician. You can use MEDORA "Find Doctors" to compare specialists near you.';
  } else if (lower.includes('sugar') || lower.includes('diabet') || lower.includes('thyroid') || lower.includes('சர்க்கரை') || lower.includes('தைராய்டு')) {
    suggestedDepartment = 'Endocrinologist';
    reply = isTamil
      ? 'நீரிழிவு (சர்க்கரை நோய்) அல்லது தைராய்டு தொடர்பான தகவல்களுக்கு **நாளமில்லா சுரப்பி நிபுணர் (Endocrinologist)** அல்லது பொது மருத்துவர் வழிகாட்டுவார். HbA1c, Fasting Glucose மற்றும் TSH பரிசோதனை அறிக்கைகளை MEDORA "AI Report Analyzer"-ல் பதிவேற்றி எளிய விளக்கம் பெறலாம்.'
      : 'For blood sugar, diabetes, or thyroid questions, an **Endocrinologist** or **General Physician** is the right department. You can also upload your HbA1c, Fasting Glucose, or TSH report in the MEDORA **AI Report Analyzer** to see plain-language explanations and questions to ask your doctor.';
  } else if (lower.includes('skin') || lower.includes('rash') || lower.includes('acne') || lower.includes('தோல்')) {
    suggestedDepartment = 'Dermatologist';
    reply = isTamil
      ? 'தோல், முடி அல்லது நகங்கள் தொடர்பான பிரச்சனைகளுக்கு **தோல் மருத்துவர் (Dermatologist)** ஆலோசனை உதவும். மருந்துகளை மருத்துவர் பரிந்துரை இன்றி பயன்படுத்த வேண்டாம்.'
      : 'For skin, hair, or nail concerns, a **Dermatologist** can evaluate your condition safely. Avoid self-medicating with prescription creams without a doctor’s evaluation.';
  } else if (lower.includes('bone') || lower.includes('joint') || lower.includes('knee') || lower.includes('back') || lower.includes('எலும்பு') || lower.includes('மூட்டு')) {
    suggestedDepartment = 'Orthopedic Specialist';
    reply = isTamil
      ? 'எலும்பு, மூட்டு அல்லது முதுகு வலிக்கு **எலும்பியல் நிபுணர் (Orthopedic Specialist)** அல்லது **இயன்முறை மருத்துவர் (Physiotherapist)** அணுகலாம்.'
      : 'For bone, joint, or back discomfort, an **Orthopedic Specialist** (or **Physiotherapist** for rehabilitation) is appropriate.';
  } else if (lower.includes('child') || lower.includes('baby') || lower.includes('pediatric') || lower.includes('குழந்தை')) {
    suggestedDepartment = 'Pediatrician';
    reply = isTamil
      ? 'குழந்தைகளின் ஆரோக்கியம் மற்றும் தடுப்பூசி அட்டவணைக்கு **குழந்தை நல மருத்துவர் (Pediatrician)** ஆலோசனை பெறுவது அவசியம்.'
      : 'For infants and children’s health or immunization schedules, please consult a **Pediatrician**. You can also check the MEDORA Vaccination tracker.';
  } else if (lower.includes('report') || lower.includes('cbc') || lower.includes('blood') || lower.includes('அறிக்கை')) {
    suggestedDepartment = 'General Physician';
    reply = isTamil
      ? 'உங்கள் இரத்தப் பரிசோதனை அல்லது ஆய்வக அறிக்கையைப் புரிந்துகொள்ள **AI Report Analyzer** பக்கத்திற்குச் செல்லவும். இது உங்கள் மதிப்புகளை நிலையான வரம்புகளுடன் ஒப்பிட்டு எளிய தமிழில் விளக்கும் (ஆனால் மருத்துவரின் முடிவை மாற்றாது).'
      : 'To understand lab values like CBC, Lipid Profile, or Thyroid tests, open the **AI Report Analyzer** page. It compares stated reference ranges and prepares helpful questions for your treating doctor.';
  } else {
    reply = isTamil
      ? 'வணக்கம்! நான் **MEDORA AI ASSISTANT**. மருத்துவச் சொற்கள் விளக்கம், சரியான மருத்துவத் துறையைத் தேர்ந்தெடுத்தல், மருத்துவர் முன்பதிவு வழிகாட்டல் மற்றும் தடுப்பு சுகாதார தகவல்களில் நான் உங்களுக்கு உதவ முடியும். உங்கள் கேள்வியை தமிழிலோ ஆங்கிலத்திலோ கேட்கலாம்.'
      : 'Hello! I am **MEDORA AI ASSISTANT** (Demo Mode). I can help explain common medical terms, guide you to the right hospital department/specialist, clarify lab report parameters, and share preventive health education. How can I help you today?';
  }

  return {
    reply,
    isEmergency: false,
    suggestedDepartment,
    disclaimer: isTamil ? SAFETY_DISCLAIMER_TA : SAFETY_DISCLAIMER_EN,
    mode: 'demo-intelligent-engine',
  };
}

export async function analyzeMedicalReportText({ rawText, reportType = 'General Lab Report', language = 'en' }) {
  const isTamil = language === 'ta';
  const text = (rawText || '').trim();

  if (!text) {
    return {
      parsed: false,
      summary: 'No readable text could be extracted. Please upload a clearer image/text or paste the report values.',
      parameters: [],
      questionsForDoctor: ['Could you review the attached original laboratory document with me?'],
      limitations:
        'Automated extraction requires clear, legible input. Unclear values are never guessed. Always consult a qualified doctor.',
    };
  }

  const extracted = [];
  const lines = text.split(/\r?\n/);

  for (const bio of REFERENCE_BIOMARKERS) {
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      if (bio.aliases.some((alias) => lowerLine.includes(alias))) {
        const numMatch = line.match(/(\d+(?:\.\d+)?)/);
        if (numMatch) {
          const val = parseFloat(numMatch[1]);
          let status = 'Normal';
          if (val < bio.min) status = 'Low';
          else if (val > bio.max) status = 'High';

          if (!extracted.some((e) => e.name === bio.key)) {
            extracted.push({
              name: bio.key.replace(/\b\w/g, (c) => c.toUpperCase()),
              value: val,
              unit: bio.unit,
              referenceRange: bio.rangeText,
              status,
              explanationEn: bio.enNote,
              explanationTa: bio.taNote,
            });
          }
          break;
        }
      }
    }
  }

  const outOfRange = extracted.filter((p) => p.status !== 'Normal');
  const questionsForDoctor = outOfRange.length
    ? outOfRange.map(
        (p) => `My ${p.name} is ${p.value} ${p.unit} (outside ${p.referenceRange}). What could explain this in my clinical context?`
      )
    : ['Are all these results reassuring given my current symptoms and medical history?', 'When should I repeat these routine tests?'];

  let aiSummaryEn =
    extracted.length > 0
      ? `Identified ${extracted.length} standard parameter(s) from your ${reportType}. ${outOfRange.length} value(s) appear outside the stated reference range and should be reviewed with your treating physician.`
      : `Extracted report text (${text.slice(0, 140)}...). No standard numeric biomarkers matched automatically; please review the full document directly with your doctor.`;

  let aiSummaryTa =
    extracted.length > 0
      ? `உங்கள் ${reportType} அறிக்கையிலிருந்து ${extracted.length} பரிசோதனை அளவுகள் கண்டறியப்பட்டன. அவற்றில் ${outOfRange.length} அளவுகள் நிலையான வரம்பிற்கு வெளியே உள்ளன. தயவுசெய்து உங்கள் மருத்துவரிடம் இதை ஆலோசிக்கவும்.`
      : `அறிக்கை உரை பெறப்பட்டது. துல்லியமான மருத்துவ விளக்கத்திற்கு உங்கள் மருத்துவரிடம் நேரடியாக காட்டவும்.`;

  // Optional Gemini enrichment if API key is configured
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && text.length > 10) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });
      const prompt = `Summarize this medical lab report text for a patient in simple ${
        isTamil ? 'Tamil and English' : 'English'
      }. Highlight any values outside normal reference ranges, explain medical terms simply, do NOT diagnose or prescribe treatment, and recommend doctor review.\n\nReport Text:\n${text.slice(0, 3000)}`;
      const res = await model.generateContent(prompt);
      const geminiText = res.response.text();
      if (isTamil) aiSummaryTa = geminiText;
      else aiSummaryEn = geminiText;
    } catch (err) {
      console.warn('[MEDORA Report AI] Using deterministic parser fallback:', err.message);
    }
  }

  return {
    parsed: true,
    reportType,
    parameters: extracted,
    outOfRangeCount: outOfRange.length,
    summaryEn: aiSummaryEn,
    summaryTa: aiSummaryTa,
    questionsForDoctor,
    limitations:
      'Important Limitation: This AI analyzer only highlights numeric patterns against general reference ranges and translates medical terms. Reference ranges vary by laboratory method, age, and sex. It does NOT diagnose diseases or prescribe treatments. Always have your qualified doctor review the original report.',
  };
}

export function rankDoctors(doctors, criteria = {}) {
  const {
    specialization = '',
    condition = '',
    sortBy = 'best_match',
    availableTodayOnly = false,
    onlineOnly = false,
    hospitalOnly = false,
    userLat = null,
    userLng = null,
    maxFee = null,
  } = criteria;

  const qSpec = specialization.trim().toLowerCase();
  const qCond = condition.trim().toLowerCase();

  let filtered = doctors.filter((doc) => {
    if (availableTodayOnly && !doc.availableToday) return false;
    if (onlineOnly && !doc.onlineConsultation) return false;
    if (hospitalOnly && !doc.consultationType?.includes('Hospital') && !doc.consultationType?.includes('Both')) return false;
    if (maxFee && doc.consultationFee > Number(maxFee)) return false;
    if (qSpec && qSpec !== 'all' && !doc.specialization.toLowerCase().includes(qSpec) && !doc.subSpecialization.toLowerCase().includes(qSpec)) {
      return false;
    }
    return true;
  });

  const scored = filtered.map((doc) => {
    const distanceKm =
      userLat !== null && userLng !== null && doc.gps?.lat && doc.gps?.lng
        ? calculateDistanceKm(Number(userLat), Number(userLng), doc.gps.lat, doc.gps.lng)
        : null;

    let score = 0;
    const reasons = [];

    // 1 & 2: Specialization & sub-specialization / condition match
    if (qSpec && doc.specialization.toLowerCase().includes(qSpec)) {
      score += 30;
      reasons.push(`specializes in ${doc.specialization}`);
    } else if (qCond) {
      const condMatch =
        doc.subSpecialization.toLowerCase().includes(qCond) ||
        (doc.treatedConditions || []).some((c) => c.toLowerCase().includes(qCond)) ||
        doc.specialization.toLowerCase().includes(qCond);
      if (condMatch) {
        score += 28;
        reasons.push(`treats conditions matching "${condition}"`);
      }
    }

    // 3: Verified credentials
    if (doc.verifiedCredentials) {
      score += 15;
      reasons.push(doc.isDemoProfile ? 'has verified-status demo credentials' : 'holds verified medical credentials');
    }

    // 4 & 5: Experience
    const expScore = Math.min(doc.experienceYears * 1.2, 24);
    score += expScore;
    if (doc.experienceYears >= 8) {
      reasons.push(`has ${doc.experienceYears} years of clinical experience`);
    }

    // 6: Patient reviews
    if (doc.rating > 0) {
      score += doc.rating * 4;
      if (doc.rating >= 4.5) reasons.push(`rated ${doc.rating}/5 (${doc.reviewCount} reviews)`);
    }

    // 7: Availability
    if (doc.availableToday) {
      score += 10;
      reasons.push('is available for consultation today');
    }

    // 8: Distance
    if (distanceKm !== null) {
      const distBonus = Math.max(0, 20 - distanceKm * 1.5);
      score += distBonus;
      if (distanceKm <= 10) reasons.push(`is ${distanceKm} km away`);
    }

    // 9: Reasonable fee
    if (doc.consultationFee <= 600) score += 5;

    const reasonText =
      reasons.length > 0
        ? `Recommended because this doctor ${reasons.slice(0, 4).join(', ')}.${
            doc.isDemoProfile ? ' [Clearly labeled Fictional Demo Profile]' : ''
          }`
        : `Listed under ${doc.specialization} at ${doc.hospitalAffiliation}.${
            doc.isDemoProfile ? ' [Fictional Demo Profile]' : ''
          }`;

    return {
      ...doc,
      distanceKm,
      matchScore: Math.round(score),
      recommendationExplanation: reasonText,
    };
  });

  scored.sort((a, b) => {
    switch (sortBy) {
      case 'experience':
        return b.experienceYears - a.experienceYears;
      case 'rating':
        return b.rating - a.rating;
      case 'nearest':
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      case 'fee_low':
        return a.consultationFee - b.consultationFee;
      case 'best_match':
      default:
        return b.matchScore - a.matchScore;
    }
  });

  return scored;
}
