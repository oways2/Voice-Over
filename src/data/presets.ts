import { ScriptPreset } from '../types/tts';
import { VOICES_CATALOG } from './voices';

export const DEFAULT_USER_PROMPT =
  'A deep, confident, and highly professional voiceover. The tone should be authoritative, trustworthy, and cinematic, suitable for a major corporate logistics and supply chain brand. Keep a steady pace.';

export const DEFAULT_USER_SCRIPT = 'Evertrust... for logistics and supplies. ... Be with us.';

export const DEFAULT_VOICE_ID = 'Fenrir';

export const VOICES_LIST = VOICES_CATALOG;

export const SCRIPT_PRESETS: ScriptPreset[] = [
  {
    id: 'preset-user-primary',
    title: 'Brand Signature (Primary)',
    titleAr: 'الشعار الرسمي للعلامة التجارية',
    category: 'Official',
    text: 'Evertrust... for logistics and supplies. ... Be with us.',
    stylePrompt:
      'A deep, confident, and highly professional voiceover. The tone should be authoritative, trustworthy, and cinematic, suitable for a major corporate logistics and supply chain brand. Keep a steady pace.',
    voiceId: 'Fenrir',
    badge: 'Requested Script',
  },
  {
    id: 'preset-sudanese-official',
    title: 'إيفرترست (لهجة سودانية رسمية)',
    titleAr: 'إيفرترست للوجستيات - سوداني',
    category: 'Sudanese',
    text: 'إيفرترست... للخدمات اللوجستية والتوريد... خليك معانا، ثقة وأمان من المينا طوالي للباب.',
    stylePrompt:
      'تحدث باللهجة السودانية الأصيلة الرصينة بلكنة الخرطوم الواضحة. نبرة صوتية عميقة، واثقة وفخمة، تناسب الشركات الكبرى للوجستيات وسلاسل التوريد، مع إيقاع متزن ووقفات مدروسة.',
    voiceId: 'sd-m-tariq',
    badge: 'سوداني - رجال',
  },
  {
    id: 'preset-sudanese-hospitality',
    title: 'ترحيب وخدمة عملاء (سوداني)',
    titleAr: 'ترحيب سوداني دافئ',
    category: 'Sudanese',
    text: 'أهلاً ومرحب بيكم في إيفرترست... شحنتك عندنا في أيد أمينة، وين ما كنت في السودان أو بره السودان... بنوصلك بالثقة والالتزام.',
    stylePrompt:
      'تحدثي باللهجة السودانية الدافئة الودودة بلكنة أم درمان الأصيلة. صوت نسائي مريح، واثق ومحبب يعكس الكرم السوداني والاحترافية العالية في خدمة العملاء.',
    voiceId: 'sd-f-nada',
    badge: 'سوداني - ستات',
  },
  {
    id: 'preset-sudanese-ports',
    title: 'لوجستيات بورتسودان والولايات',
    titleAr: 'حركة الموانئ والنقل السوداني',
    category: 'Sudanese',
    text: 'من مينا بورتسودان للخرطوم ولكل الولايات... إيفرترست بتحرك عجلة الإمداد بدقة، وسرعة، ومصداقية ما بتتهز.',
    stylePrompt:
      'نبرة صوتية سودانية قوية ومهيبة تعبر عن حجم الشحن البحري والبري، بأسلوب سينمائي حازم ومخارج حروف سودانية أصيلة وواضحة.',
    voiceId: 'sd-m-babikir',
    badge: 'بورتسودان',
  },
  {
    id: 'preset-arabic-signature',
    title: 'Arabic Logistics Edition',
    titleAr: 'النسخة العربية الفصحى',
    category: 'Bilingual',
    text: 'إيفرترست... للخدمات اللوجستية والتوريد. ... كن معنا.',
    stylePrompt:
      'نبرة صوتية رخيمة، واثقة وفخمة جداً، تتسم بالهيبة والمصداقية والاحترافية العالية. تناسب إعلانات شركات الدعم اللوجستي وسلاسل التوريد الكبرى، مع إيقاع متزن وهادئ.',
    voiceId: 'Fenrir',
    badge: 'Arabic Fusha',
  },
  {
    id: 'preset-global-network',
    title: 'Global Supply Chain Manifesto',
    titleAr: 'بيان سلاسل الإمداد العالمية',
    category: 'Supply Chain',
    text: 'From deep-water ports across oceans to automated inland hubs... Evertrust engineers the velocity of global commerce. ... Unyielding precision. Unrivaled trust.',
    stylePrompt:
      'A grand, cinematic narrator with a resonant baritone voice. Powerful, composed, reflecting monumental scale, heavy maritime trade, and flawless logistics reliability.',
    voiceId: 'Fenrir',
    badge: 'Cinematic Scale',
  },
];

export const STYLE_CHIPS = [
  {
    label: 'لهجة سودانية خرطومية رصينة',
    prompt: 'تحدث باللهجة السودانية الخرطومية الرصينة مع نبرة واثقة وفخمة وإيقاع هادئ متزن.',
  },
  {
    label: 'لهجة سودانية دافئة للضيافة',
    prompt: 'تحدث باللهجة السودانية الدافئة والودودة بأسلوب قريب للقلب ومليء بالثقة.',
  },
  {
    label: 'نبرة إعلانية سودانية حماسية',
    prompt: 'نبرة إعلانية سودانية عصرية، حماسية وسريعة البديهة مناسبة للإعلانات التجارية.',
  },
  {
    label: 'Deep & Authoritative',
    prompt: 'Deep, resonant, commanding baritone voice with calm authority.',
  },
  {
    label: 'Cinematic Corporate',
    prompt: 'Cinematic and evocative, suitable for high-budget corporate trailers.',
  },
  {
    label: 'Steady Logistics Pace',
    prompt: 'Measured, steady pacing with deliberate pauses between milestones.',
  },
];
