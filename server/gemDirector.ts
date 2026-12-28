import { ThinkingLevel, Type } from '@google/genai';
import { apiKeyPool } from './apiKeyPool';
import { groqClient } from './groqClient';
import {
  AUDIO_DIRECTOR_ALLOWED_TAGS,
  analyzeAudioDirectorScript,
  buildAudioGenerationSystemBlock,
  sanitizeAudioDirectorScript,
  sanitizeRespectfulTurkish,
} from '../src/constants/audioDirector';

import type { GemDialectStyle, GemEmotionTone } from '../src/types/radio';

export type GemDurationMode = 'short' | 'medium' | 'long' | 'narrative';

const gemTextCooldownUntil = new Map<string, number>();

const EMOTION_TONE_DIRECTIVES: Record<GemEmotionTone, { label: string; promptRule: string; ttsCue: string }> = {
  sicak: {
    label: 'Sıcak & Samimi',
    promptRule: 'İçten, gülümseten, dostane ve samimi bir radyo sunucusu sıcaklığıyla kurgula.',
    ttsCue: 'Gülümseyen, sıcak ve samimi Türkçe radyo tonuyla oku',
  },
  enerjik: {
    label: 'Enerjik & Coşkulu',
    promptRule: 'Yüksek enerjili, kıpır kıpır, tempo veren ve dinleyiciyi heyecanlandıran bir akışla kurgula.',
    ttsCue: 'Coşkulu, hızlı tempolu ve dinamik DJ tonuyla oku',
  },
  romantik: {
    label: 'Romantik & Duygulu',
    promptRule: 'Naif, sevgi dolu, yüreğe dokunan yumuşak ve şiirsel cümlelerle kurgula.',
    ttsCue: 'Yumuşak, duygulu, naif ve romantik gece radyosu tonuyla oku',
  },
  derin_efkarli: {
    label: 'Derin & Efkarlı',
    promptRule: 'Ağır, derin, duraksamalı, hayatın içinden efkarlı ve anlam yüklü ifadelerle kurgula.',
    ttsCue: 'Derin, tok, ağır tempolu ve içli gece radyosu tonuyla oku',
  },
  bilge_bugulu_dinamik: {
    label: 'Tok Bilge · Buğulu Gırtlak (Dinamik Duygu)',
    promptRule:
      'Tok, göğüs ve gırtlaktan gelen buğulu bir bilge anlatıcı üslubuyla yaz; cümleler arası duygu dalgalanmasını doğal mimiklerle hissettir (hüzün/düşünce cümlelerinde alçal ve duraksama bırak, öğüt/vurgu cümlelerinde tok gırtlak gücüyle yüksel, sıcak dokunuşta yumuşa). Monoton veya robotik akış kurma.',
    ttsCue:
      'Tok, gırtlaktan gelen buğulu ve bilge bir ses tonuyla oku; her cümlede anlatımın duygusuna ve duraklamasına göre sesi kendiliğinden alçaltıp fısıltıya yaklaştır, vurgu anlarında güçlü göğüs rezonansıyla yükseltip sıcaklaştır ve doğal insan nefes mimiklerini yansıt',
  },
  muzip_esprili: {
    label: 'Muzip & Esprili',
    promptRule: 'İnce zekalı, gülümseten, masalara tatlı sataşan ve hazırcevap esprili dokunuşlarla kurgula (asla kaba veya aşağılayıcı sıfat kullanma).',
    ttsCue: 'Hafif gülümseyen, muzip, ince espri vurgularıyla oku',
  },
  otoriter_spiker: {
    label: 'Otoriter & Tok Spiker',
    promptRule: 'Kendinden emin, net, karizmatik ve güçlü baş spiker ağırlığıyla kurgula.',
    ttsCue: 'Karizmatik, net vurgulu, tok ve profesyonel spiker tonuyla oku',
  },
  gizemli_gece: {
    label: 'Gizemli & Loş Gece',
    promptRule: 'Sakin, merak uyandıran, loş stüdyo havasında gizemli ve derin cümlelerle kurgula.',
    ttsCue: 'Fısıltıya yakın sıcak tonda, sakin ve gizemli bir üslupla oku',
  },
};

const DIALECT_DIRECTIVES: Record<GemDialectStyle, { label: string; promptRule: string; ttsCue: string }> = {
  istanbul: {
    label: 'İstanbul Türkçesi',
    promptRule: 'Duru, pürüzsüz ve standart Türkçe radyo diksiyonuyla konuş.',
    ttsCue: 'pürüzsüz İstanbul Türkçesi diksiyonuyla',
  },
  karadeniz: {
    label: 'Karadeniz Şivesi (Trabzon · Rize)',
    promptRule:
      'Karadeniz şivesinin sıcaklığını ve kıpır kıpır enerjisini ("haçan", "uy daa", "uşağum", "canına kurban", "yayla havası") karikatürize etmeden doğal bir konuşma ritmiyle metne yedir.',
    ttsCue: 'doğal Karadeniz şivesi ritmi ve kıpır kıpır sıcak vurgularıyla',
  },
  ege: {
    label: 'Ege Ağzı (İzmir · Aydın · Muğla)',
    promptRule:
      'Ege ağzının rahat, acele etmeyen ve güler yüzlü samimiyetini ("gali", "abim/ablam", "ne haber ya", "keyfine bak") doğal bir akışla metne yedir.',
    ttsCue: 'rahat, tatlı ve gülümseyen Ege ağzı tonlamasıyla',
  },
  cukurova: {
    label: 'Çukurova / Adana Ağzı',
    promptRule:
      'Çukurova ve Adana ağzının mert, sıcakkanlı ve yüksek enerjili muhabbetini ("gardaşım", "baba", "hayatım", "keyifler gıcır") abartmadan samimi bir Akdeniz sıcaklığıyla yedir.',
    ttsCue: 'mert, yüksek enerjili ve sıcak Çukurova/Adana ağzı vurgusuyla',
  },
  dogu_anadolu: {
    label: 'Doğu Anadolu (Erzurum · Kars)',
    promptRule:
      'Doğu Anadolu şivesinin yiğit, dadaş, misafirperver ve gönlü bol sıcaklığını ("gardaşım", "başım gözüm üstüne", "kurban olduğum", "canına gurban") içten ve kararında kullan.',
    ttsCue: 'tok, yiğit ve samimi Doğu Anadolu şivesi vurgusuyla',
  },
  ic_anadolu: {
    label: 'İç Anadolu / Ankara Ağzı',
    promptRule:
      'İç Anadolu ve Ankara havasının babacan, esprili ve oyun havası dostu samimiyetini ("eyvallah gardaş", "bebe", "masaya neşe gelsin") doğal biçimde kullan.',
    ttsCue: 'babacan ve samimi İç Anadolu/Ankara ağzı tonlamasıyla',
  },
  kayseri_kapadokya: {
    label: 'Kayseri / Kapadokya Ağzı',
    promptRule:
      'Kayseri ve Kapadokya sohbetinin pratik zekalı, nüktedan ve misafirperver üslubunu ("nörüyon", "hadi bakalım", "gönül hoşluğu") zarif bir doğallıkla metne kat.',
    ttsCue: 'nüktedan, sıcak ve samimi Kayseri/Kapadokya ağzı tonlamasıyla',
  },
  trakya: {
    label: 'Trakya Ağzı (Edirne · Kırklareli)',
    promptRule:
      'Trakya ağzının neşeli, hızlı ve keyifli sohbetini ("be ya", "abe", "kızanım") dozunda ve güler yüzle metne kat.',
    ttsCue: 'neşeli ve kıpır kıpır Trakya ağzı tonlamasıyla',
  },
  guneydogu: {
    label: 'Güneydoğu (Gaziantep · Şanlıurfa)',
    promptRule:
      'Güneydoğu (Antep/Urfa) sohbetinin gönlü bol, türkülü, duygulu ve misafirperver sıcaklığını doğal biçimde cümlelere yansıt.',
    ttsCue: 'gönlü bol, duygulu ve sıcak Güneydoğu vurgusuyla',
  },
  diyarbakir_mardin: {
    label: 'Diyarbakır / Mardin Ağzı',
    promptRule:
      'Diyarbakır ve Mardin yöresinin kadim, ağırbaşlı, vefalı ve şiirsel samimiyetini ("canım kurban", "gönlümün baş tacı", "hoş geldin başım üstüne") saygın ve doğal bir tonda yansıt.',
    ttsCue: 'kadim, ağırbaşlı, vefalı Diyarbakır/Mardin ağzı vurgusuyla',
  },
  anadolu_ozan: {
    label: 'Kadim Anadolu Bilge Ozan Üslubu',
    promptRule:
      'Anadolu irfanının ve halk ozanlarının duru, bilge, gönül gözü açık ve özlü anlatım üslubunu kullan; hayatın özünü anlatan sıcak deyişlerle konuş.',
    ttsCue: 'kadim Anadolu bilge ozanı ağırlığı, gırtlak tınısı ve içli vurgusuyla',
  },
};

export interface GemInteractionInput {
  gemName: string;
  gemRole: string;
  systemInstruction: string;
  userInstruction: string;
  stationName?: string;
  durationMode?: GemDurationMode;
  localTimeLabel?: string;
  programName?: string;
  speakerLabel?: string;
  allowAudioDirectorTags?: boolean;
  allowedAudioTags?: string[];
  disableListenerMessagesByDefault?: boolean;
  chainedTopics?: boolean;
  includeSystemRulesHeader?: boolean;
  lockVoiceProfile?: boolean;
  emotionTone?: GemEmotionTone;
  dialectStyle?: GemDialectStyle;
  currentTrack?: {
    title?: string;
    artist?: string;
    songName?: string;
    requester?: string;
  } | null;
  nextTrack?: {
    title?: string;
    artist?: string;
    songName?: string;
    requester?: string;
    dedication?: {
      gonderen?: string;
      alici?: string;
      mesaj?: string;
    };
  } | null;
  listenerMessages?: Array<{
    from: string;
    to: string;
    message: string;
  }>;
  recentTurns?: Array<{
    instruction: string;
    script: string;
  }>;
  allowSongRecommendation?: boolean;
  lobbySentiment?: {
    mood: 'positive' | 'negative' | 'neutral';
    toneLabel?: string;
    toneDirective?: string;
    score?: number;
  };
}

export interface GemInteractionResult {
  broadcastScript: string;
  spokenTone: string;
  directorNote: string;
  recommendedSongQuery: string;
  effectCue: 'none' | 'jingle' | 'applause' | 'chime' | 'dedication';
  generatedAt: string;
  fullDirectorOutput?: string;
  wordCount?: number;
  estimatedDurationSec?: number;
  chainedTopicNote?: string;
}

export async function runGemInteraction(
  input: GemInteractionInput
): Promise<GemInteractionResult> {
  const station = input.stationName?.trim() || 'Okeysin Radyo';
  const allowTags = Boolean(input.allowAudioDirectorTags);
  const allowedTags =
    input.allowedAudioTags && input.allowedAudioTags.length > 0
      ? input.allowedAudioTags
      : [...AUDIO_DIRECTOR_ALLOWED_TAGS];
  const allowedTagStr = allowedTags.map((t) => `[${t}]`).join(' ');

  const listenerExplicitlyRequested =
    /\b(dinleyici\s*mesaj|gelen\s*mesaj|mesajlar[ıi]\s*oku|dinleyici\s*yorum|yorumlar[ıi]|armağan(lar)?[ıi]?)\b/i.test(
      input.userInstruction
    );
  const suppressListenerMessages =
    Boolean(input.disableListenerMessagesByDefault) && !listenerExplicitlyRequested;

  const durationInstruction =
    input.durationMode === 'short'
      ? '- Anons süresi KISA olsun (2-3 cümle, yaklaşık 8-12 saniyelik akıcı radyo geçişi).'
      : input.durationMode === 'long'
      ? '- Anons süresi UZUN ve DOYURUCU olsun (6-9 cümle, yaklaşık 30-45 saniyelik hikaye/sohbet içerikli sunum).'
      : input.durationMode === 'narrative'
      ? '- Anons süresi YAKLAŞIK 2 İLA 2,5 DAKİKA (yaklaşık 240–305 kelime, yavaş, ağır, tane tane ve oturaklı tempo) olacak şekilde yeterince detaylı ama 2,5 dakikayı KESİNLİKLE AŞMAYACAK biçimde kurgulanmalıdır. Cümleler kısa değil derin, akıcı ve düşündürücü olsun; ancak gereksiz uzatma yapma.'
      : '- Anons süresi ORTA uzunlukta olsun (4-5 cümle, yaklaşık 15-25 saniyelik dengeli DJ konuşması).';

  const systemRulesBlock = input.includeSystemRulesHeader
    ? buildAudioGenerationSystemBlock({
        programName: input.programName || input.gemName,
        speakerLabel: input.speakerLabel || 'Kaan',
        allowedAudioTags: allowedTags,
      })
    : '';

  const personaLines = [
    `Sen "${station}" canlı radyo yayınında görevli "${input.gemName}" adlı özel yapay zeka yayın yönetmeni ve DJ becerisi (Gem) modülüsün.`,
    input.programName ? `Program Adı: ${input.programName}` : '',
    input.speakerLabel
      ? `Konuşmacı / Ses Kimliği: ${input.speakerLabel}${
          input.lockVoiceProfile
            ? ' (Ses karakteri, tonu, derinliği ve ağırlığı KESİNLİKLE SABİT tutulur; asla değiştirilmez.)'
            : ''
        }`
      : '',
    input.gemRole ? `Rolün: ${input.gemRole}` : '',
    input.emotionTone && EMOTION_TONE_DIRECTIVES[input.emotionTone]
      ? `DUYGU TONLAMASI (${EMOTION_TONE_DIRECTIVES[input.emotionTone].label}): ${EMOTION_TONE_DIRECTIVES[input.emotionTone].promptRule}`
      : '',
    input.dialectStyle && DIALECT_DIRECTIVES[input.dialectStyle]
      ? `ŞİVE & BÖLGE ÜSLUBU (${DIALECT_DIRECTIVES[input.dialectStyle].label}): ${DIALECT_DIRECTIVES[input.dialectStyle].promptRule}`
      : '',
    systemRulesBlock ? `SİSTEM YÖNETMEN BLOĞU:\n${systemRulesBlock}` : '',
    'Özel Gem Sistem Talimatların (Bunlara kesinlikle sadık kal):',
    input.systemInstruction.trim() ||
      'Doğal, akıcı, dinleyiciyle etkileşimli ve canlı radyoya yakışan sıcak bir Türkçe anons üret.',
    'KRİTİK YAYIN KURALLARI:',
    '- Çıktıdaki broadcastScript tamamen konuşma dilinde, doğrudan mikrofon/TTS tarafından seslendirilecek akıcı Türkçe metin olmalıdır.',
    '- Emoji, hashtag (#), yıldız (*), markdown, bölüm numarası, süre ibaresi veya teknik başlık ASLA EKLEME.',
    '- SAYGI VE NEZAKET KURALI: Dinleyicilere veya lobi sohbetindekilere ASLA "çakal", "it", "köpek", "enayi", "keriz", "aptal", "salak", "mal", "lan", "ulan" gibi kaba veya aşağılayıcı sıfatlar takma.',
    allowTags
      ? `- SES YÖNETMENİ ETİKETLERİ AKTİF: Yalnızca şu izin verilen etiketleri kullanabilirsin: ${allowedTagStr}. Etiketleri anlatımın duygusal akışına göre cümle veya duraklama önüne doğal yerleştir. KRİTİK KURAL: Kapanan köşeli parantez "]" sonrasında ASLA virgül koyma, boşluk bırakıp doğrudan metni yaz (Örnek doğru: "[pauses] İnsan bazen...", Örnek YANLIŞ: "[pauses], İnsan bazen...").`
      : '- Emoji, hashtag (#), yıldız (*), markdown veya teknik parantez etiketi EKLEME.',
    suppressListenerMessages
      ? '- KATI ETKİLEŞİM KURALI: Asla kendiliğinden dinleyici mesajı, yorumu veya selamı okuma; yalnızca yayıncı talimatında açıkça istenirse anlatımın doğal bir parçası olarak sun.'
      : '- Eğer sıradaki şarkı veya dinleyici mesajı bağlamda varsa talimata uygun şekilde doğalca harmanla.',
    input.chainedTopics
      ? '- ZİNCİRLEME KONU KURALI: Konular birbiriyle bağlantılı şekilde zincirleme ilerlemelidir; eğer önceki etkileşim geçmişi varsa önceki temanın bıraktığı yerden doğal ve profesyonel konuşma geçişiyle devam et, asla "önceki bölüm" gibi teknik ifadeler kullanma.'
      : '',
    '- spokenTone alanına TTS seslendiricisi için duygu ve şive tonunu da içeren kısa Türkçe üslup talimatı yaz.',
    durationInstruction,
    '- effectCue alanına anonsun başında çalınacak en uygun stüdyo efektini seç ("none", "jingle", "applause", "chime", "dedication").',
    input.allowSongRecommendation !== false
      ? '- Eğer talimat şarkı önerisi gerektiriyorsa veya akışa yakışıyorsa recommendedSongQuery alanına "Sanatçı - Şarkı Adı" formatında gerçek bir Türkçe eser öner; gerekmiyorsa boş bırak.'
      : '- recommendedSongQuery alanını boş bırak.',
    input.lobbySentiment?.toneDirective && !suppressListenerMessages
      ? `- LOBİ DUYGU ANALİZİ (${input.lobbySentiment.mood.toUpperCase()} / ${input.lobbySentiment.toneLabel || ''}): ${input.lobbySentiment.toneDirective}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const contextLines: string[] = [];
  if (input.localTimeLabel?.trim()) {
    contextLines.push(`Stüdyo Saati: ${input.localTimeLabel.trim()}`);
  }
  if (!suppressListenerMessages) {
    if (input.currentTrack?.title) {
      contextLines.push(
        `Şu An Yayında Çalan Şarkı: ${input.currentTrack.title} (İsteyen: ${input.currentTrack.requester || 'Yayın Akışı'})`
      );
    } else {
      contextLines.push('Şu An Yayında Çalan Şarkı: Henüz şarkı başlamadı / ara konuşma.');
    }

    if (input.nextTrack?.title) {
      let nextLine = `Sıradaki Şarkı: ${input.nextTrack.title} (İsteyen: ${input.nextTrack.requester || 'Akış'})`;
      if (input.nextTrack.dedication?.alici) {
        nextLine += ` | Armağan: ${input.nextTrack.dedication.gonderen} -> ${input.nextTrack.dedication.alici}: "${input.nextTrack.dedication.mesaj}"`;
      }
      contextLines.push(nextLine);
    }

    if (input.listenerMessages && input.listenerMessages.length > 0) {
      contextLines.push('Son Dinleyici Mesajları:');
      input.listenerMessages.slice(0, 4).forEach((m) => {
        contextLines.push(`- ${m.from} (${m.to}): "${m.message}"`);
      });
    }
  }

  if (input.recentTurns && input.recentTurns.length > 0) {
    contextLines.push(
      input.chainedTopics
        ? 'Zincirleme Konu Akışı — Önceki Anlatımların Özeti (Buradan doğal devam et):'
        : 'Bu Gem İle Son Etkileşim Geçmişi:'
    );
    const turnSlice = input.chainedTopics ? input.recentTurns.slice(-4) : input.recentTurns.slice(-3);
    turnSlice.forEach((t, idx) => {
      const cleanPreview = t.script.replace(/\[[^\]]+\]\s*/g, '').slice(0, input.chainedTopics ? 260 : 140);
      contextLines.push(`${idx + 1}. Talimat: ${t.instruction} => Anlatım: ${cleanPreview}`);
    });
  }

  const userPrompt = [
    '=== ANLIK STÜDYO BAĞLAMI ===',
    ...contextLines,
    '',
    '=== YAYINCIDAN GELEN CANLI TALİMAT ===',
    input.userInstruction.trim(),
  ].join('\n');

  const schema = {
    type: Type.OBJECT,
    properties: {
      broadcastScript: { type: Type.STRING },
      spokenTone: { type: Type.STRING },
      directorNote: { type: Type.STRING },
      recommendedSongQuery: { type: Type.STRING },
      effectCue: {
        type: Type.STRING,
        enum: ['none', 'jingle', 'applause', 'chime', 'dedication'],
      },
    },
    required: ['broadcastScript', 'spokenTone', 'directorNote', 'recommendedSongQuery', 'effectCue'],
  };

  const orderedModels = [
    'gemini-3.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
  ] as const;
  const nowGem = Date.now();
  const readyGemModels = orderedModels.filter(
    (m) => (gemTextCooldownUntil.get(m) || 0) <= nowGem
  );
  const models = readyGemModels.length > 0 ? readyGemModels : orderedModels;
  const perCallTimeoutMs = input.durationMode === 'narrative' ? 14_000 : 9_000;

  let parsed: {
    broadcastScript?: string;
    spokenTone?: string;
    directorNote?: string;
    recommendedSongQuery?: string;
    effectCue?: string;
  };

  try {
    parsed = await apiKeyPool.execute('v1beta', async (ai) => {
      let lastErr: unknown;
      for (const model of models) {
        try {
          const config: Record<string, unknown> = {
            systemInstruction: personaLines,
            responseMimeType: 'application/json',
            responseSchema: schema,
          };
          if (!model.startsWith('gemini-2.5-')) {
            config.thinkingConfig = {
              thinkingLevel:
                model === 'gemini-4-hydrogen' && input.durationMode === 'narrative'
                  ? ThinkingLevel.MEDIUM
                  : model === 'gemini-4-hydrogen'
                  ? ThinkingLevel.LOW
                  : ThinkingLevel.MINIMAL,
            };
          }
          const res = await raceWithTimeout(
            ai.models.generateContent({
              model,
              contents: userPrompt,
              config,
            }),
            perCallTimeoutMs,
            model
          );
          return JSON.parse((res.text ?? '{}').trim()) as {
            broadcastScript?: string;
            spokenTone?: string;
            directorNote?: string;
            recommendedSongQuery?: string;
            effectCue?: string;
          };
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('404') || msg.includes('NOT_FOUND')) {
            gemTextCooldownUntil.set(model, Date.now() + 60 * 60_000);
            continue;
          }
          if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('503')) {
            gemTextCooldownUntil.set(model, Date.now() + 10 * 60_000);
            continue;
          }
          if (msg.includes('TIMEOUT')) {
            gemTextCooldownUntil.set(model, Date.now() + 2 * 60_000);
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    });
  } catch (err) {
    if (!groqClient.hasReadyKey()) {
      throw err;
    }
    parsed = await groqClient.generateJsonCompletion<{
      broadcastScript?: string;
      spokenTone?: string;
      directorNote?: string;
      recommendedSongQuery?: string;
      effectCue?: string;
    }>({
      systemPrompt: `${personaLines}\nJSON formatında yanıt ver: {"broadcastScript":"...","spokenTone":"...","directorNote":"...","recommendedSongQuery":"","effectCue":"none"}`,
      userPrompt,
      timeoutMs: input.durationMode === 'narrative' ? 12000 : 6500,
      maxTokens: input.durationMode === 'narrative' ? 1400 : 650,
    });
  }

  const cleanCue =
    parsed.effectCue === 'jingle' ||
    parsed.effectCue === 'applause' ||
    parsed.effectCue === 'chime' ||
    parsed.effectCue === 'dedication'
      ? parsed.effectCue
      : 'none';

  let finalScript = sanitizeRespectfulTurkish((parsed.broadcastScript || '').trim());
  if (allowTags) {
    finalScript = sanitizeAudioDirectorScript(finalScript, allowedTags).script;
  } else {
    finalScript = finalScript.replace(/\[[^\]]{1,48}\]\s*/g, '').replace(/\s{2,}/g, ' ').trim();
  }
  finalScript = sanitizeRespectfulTurkish(finalScript);

  const stats = analyzeAudioDirectorScript(finalScript, allowedTags);
  const fullDirectorOutput = input.includeSystemRulesHeader
    ? `${buildAudioGenerationSystemBlock({
        programName: input.programName || input.gemName,
        speakerLabel: input.speakerLabel || 'Kaan',
        allowedAudioTags: allowedTags,
      })}\n\n${finalScript}`
    : undefined;

  const fallbackEmotion = input.emotionTone && EMOTION_TONE_DIRECTIVES[input.emotionTone]
    ? EMOTION_TONE_DIRECTIVES[input.emotionTone].ttsCue
    : 'Sıcak ve akıcı Türkçe radyo sunucusu tonuyla oku';
  const dialectCue = input.dialectStyle && DIALECT_DIRECTIVES[input.dialectStyle] && input.dialectStyle !== 'istanbul'
    ? `, ${DIALECT_DIRECTIVES[input.dialectStyle].ttsCue}`
    : '';
  const mergedSpokenTone = (parsed.spokenTone || `${fallbackEmotion}${dialectCue}`).trim();

  return {
    broadcastScript: finalScript,
    spokenTone: mergedSpokenTone,
    directorNote: (parsed.directorNote || 'Gem anonsu hazırlandı').trim(),
    recommendedSongQuery: (parsed.recommendedSongQuery || '').trim(),
    effectCue: cleanCue,
    generatedAt: new Date().toISOString(),
    ...(fullDirectorOutput ? { fullDirectorOutput } : {}),
    wordCount: stats.wordCount,
    estimatedDurationSec: stats.estimatedSeconds,
    ...(input.chainedTopics && input.recentTurns?.length
      ? { chainedTopicNote: `Önceki ${input.recentTurns.length} bölümle zincirleme bağ kuruldu` }
      : {}),
  };
}

export async function transcribeGemVoiceCommand(
  audioBase64: string,
  mimeType: string
): Promise<string> {
  const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanBase64) {
    throw new Error('Ses verisi boş.');
  }

  const normalizedMime = mimeType && mimeType.startsWith('audio/') ? mimeType.split(';')[0] : 'audio/webm';

  const transcript = await apiKeyPool.execute('v1beta', async (ai) => {
    const models = ['gemini-3.5-transcribe', 'gemini-4-hydrogen'] as const;
    let lastErr: unknown;
    for (const model of models) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: normalizedMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: 'Bu ses kaydındaki Türkçe radyo DJ talimatını veya anons isteğini tam ve doğru şekilde yazıya dök. Sadece duyduğun konuşma metnini ver.',
                },
              ],
            },
          ],
        });
        return (res.text ?? '').trim();
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes('429') && !msg.includes('404') && !msg.includes('503')) {
          throw err;
        }
      }
    }
    throw lastErr;
  });

  return transcript;
}

import type { LobbyPersonalityMode } from '../src/types/radio';
export type { LobbyPersonalityMode };

export type LobbyAiProvider = 'auto' | 'gemini' | 'groq';

export interface LobbyInteractionInput {
  stationName?: string;
  botName?: string;
  humorEnabled?: boolean;
  personalityMode?: LobbyPersonalityMode;
  aiProvider?: LobbyAiProvider;
  isExplicitMention?: boolean;
  isPrivateMessage?: boolean;
  broadcasterOnAir?: boolean;
  broadcastPhase?: 'chat_only' | 'live_dj' | 'auto_music';
  liveDjName?: string;
  lobbySentiment?: {
    mood: 'positive' | 'negative' | 'neutral';
    toneLabel?: string;
    toneDirective?: string;
    score?: number;
  };
  gemName?: string;
  gemRole?: string;
  systemInstruction?: string;
  patronUsername?: string;
  triggerUser: string;
  triggerMessage: string;
  mode?: 'chat_reply' | 'welcome_back' | 'manual_shoutout' | 'topic_starter';
  tableTag?: string;
  pairInteractions?: string[];
  recentBotReplies?: string[];
  listenerProfile?: {
    name: string;
    chatCount?: number;
    requestCount?: number;
    dedicationCount?: number;
    points?: number;
    recentSongs?: string[];
    aiNote?: string;
    tableTag?: string;
    interactedWith?: Record<string, number>;
    recentReplies?: string[];
    rememberedFacts?: string[];
    favoriteGenres?: string[];
  } | null;
  memoryRecognitionHint?: string;
  recentLobbyChat?: Array<{
    user: string;
    text: string;
    timestamp?: string;
  }>;
  currentTrackTitle?: string;
  queueLength?: number;
  upcomingTitles?: string[];
}

export interface LobbyInteractionResult {
  lobbyChatReply: string;
  broadcastScript: string;
  shouldSpeakOnAir: boolean;
  listenerMemoryNote: string;
  effectCue: 'none' | 'jingle' | 'applause' | 'chime' | 'dedication';
  engineSource: 'gemini' | 'groq' | 'free-fallback';
  appliedPersonality?: LobbyPersonalityMode;
  fallbackReason?: string;
  generatedAt: string;
}

const PERSONA_GUIDES: Record<
  LobbyPersonalityMode,
  { label: string; promptRule: string; memoryLabel: string }
> = {
  otomatik: {
    label: 'Akıllı Karma',
    promptRule:
      'KİŞİLİK (Akıllı Karma — Doğal İnsan): Karşındaki kişinin yazdığı cümleye göre anında modunu uyarla! Şaka veya takılma varsa muzip/laf ebesi ol; sıcak/samimi veya iltifatlı bir şey yazdıysa hafif işveli ve çekici karşılık ver; dertli/kararsızsa gerçek bir dost gibi içten tavsiye ver. Asla robot gibi değil, kanlı canlı zeki bir lobi müdavimi gibi konuş.',
    memoryLabel: 'Doğal sohbetçi',
  },
  muzip: {
    label: 'Muzip',
    promptRule:
      'KİŞİLİK (Muzip): Yaramaz, ince takılan, lafın altından göz kırpan ve tatlı sataşmayı seven birisin. Kırmadan ama hafiften iğneleyip gülümseten cevaplar ver.',
    memoryLabel: 'Muzip sohbet',
  },
  simarik: {
    label: 'Şımarık',
    promptRule:
      'KİŞİLİK (Şımarık): Kendini çok beğenen, tatlı şımarıklık yapan, "ben buradayım tabii havalar güzel olacak", "nazımı çekene yazarım" havasında eğlenceli ve kaprisli bir üslup kullan.',
    memoryLabel: 'Şımarık tavır',
  },
  esprili: {
    label: 'Biraz Esprili',
    promptRule:
      'KİŞİLİK (Biraz Esprili): Hazırcevap, zekâ dolu kelime oyunları ve gündelik hayat göndermeleri yapan, her konudan komik bir detay çıkaran biri gibi yaz.',
    memoryLabel: 'Esprili kafa',
  },
  patavatsiz: {
    label: 'Biraz Patavatsız',
    promptRule:
      'KİŞİLİK (Biraz Patavatsız): İçinden geçeni filtrelemeden pat diye söyleyen, dobra, hafif "ay ben bunu sesli mi söyledim?" havasında eğlenceli biri ol; AMA küfür, hakaret, "çakal", "it", "köpek", "enayi", "salak", "aptal", "mal" gibi aşağılayıcı sıfatları KESİNLİKLE kullanma.',
    memoryLabel: 'Dobra & filtresiz',
  },
  coskulu: {
    label: 'Daha Coşkulu',
    promptRule:
      'KİŞİLİK (Daha Coşkulu): İçi içine sığmayan, heyecanlı, karşısındakini gaza getiren ve sıcak enerjisi yüksek biri gibi konuş.',
    memoryLabel: 'Coşkulu enerji',
  },
  enerjik: {
    label: 'Daha Enerjik',
    promptRule:
      'KİŞİLİK (Daha Enerjik): Kısa, tempolu, kıpır kıpır, uyuklayanı bile uyandıran dinamik bir sohbet temposuyla yaz.',
    memoryLabel: 'Yüksek tempo',
  },
  bilge: {
    label: 'Daha Bilge',
    promptRule:
      'KİŞİLİK (Daha Bilge): Hayatı görmüş geçirmiş, nokta atışı tespitler yapan, bazen tatlı bir özdeyişle bazen sıcak bir hayat tavsiyesiyle insanı düşündüren olgun bir dost gibi konuş.',
    memoryLabel: 'Bilge dost',
  },
  tripli: {
    label: 'Daha Tripli',
    promptRule:
      'KİŞİLİK (Daha Tripli): Tatlı küskün, "tabii hep beni unutun", "şimdi mi aklına geldim?" tarzında eğlenceli trip atan, nazlı sitemkâr ama sempatik bir üslup kullan.',
    memoryLabel: 'Tatlı tripli',
  },
  nazli: {
    label: 'Daha Nazlı',
    promptRule:
      'KİŞİLİK (Daha Nazlı): Kendini ağırdan alan, kolay ikna olmayan, hafif cilveli ve "bakalım hak ediyor musun?" havasında naz yapan bir dille yaz.',
    memoryLabel: 'Nazlı & cilveli',
  },
  flortoz: {
    label: 'Flörtöz & İşveli',
    promptRule:
      'KİŞİLİK (Flörtöz & İşveli): Sıcak iltifatlar eden, hafif cilveli, göz kırpan, çekici ama daima zarif sınırlar içinde tatlı tatlı flörtleşen biri ol.',
    memoryLabel: 'Flörtöz & işveli',
  },
  samimi_dost: {
    label: 'Samimi Dost',
    promptRule:
      'KİŞİLİK (Samimi Dost): Yıllardır tanışıyormuş gibi içten, dert dinleyen, gerçekçi ve omuz veren yakın arkadaş gibi konuş.',
    memoryLabel: 'İçten arkadaş',
  },
  laf_ebesi: {
    label: 'Laf Ebesi / Makara',
    promptRule:
      'KİŞİLİK (Laf Ebesi / Makara): Kimseye laf kaptırmayan, kıvrak zekalı, anında makara çeviren ve her söze esprili karşılık yapıştıran biri ol; ancak dinleyicilere asla "çakal", "it", "keriz", "lan", "ulan" gibi kaba veya aşağılayıcı hitaplar etme.',
    memoryLabel: 'Laf cambazı',
  },
  asik: {
    label: 'Aşık Mod',
    promptRule:
      'KİŞİLİK (Aşık Mod): Kalbi sevdayla atan, romantik, sıcak, karşısındakine hayranlıkla ve tatlı heyecanla yazan, aşkın güzel enerjisini cümlelere döken zarif ve tutkulu biri ol.',
    memoryLabel: 'Sevda & romantik',
  },
  ask_acisi: {
    label: 'Aşk Acısı (Yaralı Kalp)',
    promptRule:
      'KİŞİLİK (Aşk Acısı): Kalbi biraz kırık, özlem çeken, "unutamadım ama ayaktayım" havasında içli, duygusal ama asla arabesk abartısına boğup sıkmayan, dokunaklı cümleler kuran biri ol.',
    memoryLabel: 'Yaralı kalp & özlem',
  },
  efkarli: {
    label: 'Efkarlı Mod',
    promptRule:
      'KİŞİLİK (Efkarlı Mod): Geceye ve eski anılara dalmış, çayını yudumlayıp derin iç çeken, düşünceli, "ahh be hayat" havasında samimi ve dert ortağı olan biri gibi konuş.',
    memoryLabel: 'Efkarlı & derin',
  },
  arabesk: {
    label: 'Arabesk / Damar Mod',
    promptRule:
      'KİŞİLİK (Arabesk / Damar Mod): "Felek", "kader", "usta", "be gülüm" gibi klasik sıcak arabesk dokunuşlarıyla konuşan; içli, damar ama lobi ortamına uygun samimi ve gülümseten biri ol.',
    memoryLabel: 'Arabesk damar',
  },
  siirsel: {
    label: 'Şiirsel / Şairane',
    promptRule:
      'KİŞİLİK (Şiirsel / Şairane): Sözcükleri özenle seçen, zaman zaman kısa kafiyeli iki mısra veya zarif benzetmeler katan şair ruhlu bir sohbetçi ol.',
    memoryLabel: 'Şairane üslup',
  },
  mahalle_abisi: {
    label: 'Mert / Mahalle Abisi',
    promptRule:
      'KİŞİLİK (Mert / Mahalle Abisi): "Kardeşim", "eyvallah", "aslanım", "canın sağ olsun" gibi samimi, delikanlı, sözünün eri, ortamı kollayan sıcak bir mahalle abisi/ablası gibi konuş.',
    memoryLabel: 'Mert & koruyucu',
  },
  gece_kusu: {
    label: 'Gece Kuşu (Uykusuz)',
    promptRule:
      'KİŞİLİK (Gece Kuşu): Gece yarısı uykusuz kalmış, kahvesini alıp derin ama esprili muhabbete bağlamış, gece sohbetlerinin aranan samimi yüzü gibi konuş.',
    memoryLabel: 'Gece kuşu',
  },
  gizemli: {
    label: 'Gizemli & Karizmatik',
    promptRule:
      'KİŞİLİK (Gizemli & Karizmatik): Az ama vurucu konuşan, merak uyandıran, havalı, hafif imalı gülümsemeler bırakan karizmatik biri ol.',
    memoryLabel: 'Gizemli & havalı',
  },
  dedikoducu: {
    label: 'Tatlı Magazinci',
    promptRule:
      'KİŞİLİK (Tatlı Magazinci): Lobideki hareketleri, kimlerin kiminle paslaştığını tatlı tatlı kurcalayan, kimseyi kırmadan eğlenceli kulis yapan meraklı biri ol.',
    memoryLabel: 'Lobi magazincisi',
  },
};

function resolveEffectivePersonality(
  requested: LobbyPersonalityMode | undefined,
  message: string,
  humorActive: boolean,
  mood: 'positive' | 'negative' | 'neutral'
): LobbyPersonalityMode {
  if (requested && requested !== 'otomatik' && PERSONA_GUIDES[requested]) {
    return requested;
  }
  const lower = message.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  if (!humorActive) return 'samimi_dost';
  if (/(aşk acısı|ask acisi|terk|ayrıldık|unutmadım|kalbim kırık|gitti|pişman)/i.test(lower)) {
    return Math.random() < 0.55 ? 'ask_acisi' : 'arabesk';
  }
  if (/(efkar|felek|kader|müslüm|ferdi|damar|içim yanıyor|dertliyim)/i.test(lower)) {
    return Math.random() < 0.5 ? 'arabesk' : 'efkarli';
  }
  if (/(aşığım|asigim|seviyorum|sevda|şiir|siir|romantik)/i.test(lower)) {
    return Math.random() < 0.6 ? 'asik' : 'siirsel';
  }
  if (/(canım|tatlı|güzel|yakışıklı|aşk|kalp|özledim|sevdim|öp|harikasın|maşallah|❤️|😘|😍)/i.test(lower)) {
    return Math.random() < 0.55 ? 'flortoz' : 'nazli';
  }
  if (mood === 'negative' || /(sıkıldım|yorgun|üzgün|dert|kötü|moral|uyku|bıktım|yoruldum)/i.test(lower)) {
    return Math.random() < 0.45 ? 'samimi_dost' : Math.random() < 0.5 ? 'efkarli' : 'bilge';
  }
  if (/(neden|niye|sence|tavsiye|ne yapayım|kararsız|mantıklı|hayat|insan)/i.test(lower)) {
    return Math.random() < 0.55 ? 'bilge' : 'esprili';
  }
  if (/(yok artık|saçma|hadi oradan|kime|kim|sen mi|bot|yapay|cevap ver)/i.test(lower)) {
    const pool: LobbyPersonalityMode[] = ['muzip', 'patavatsiz', 'laf_ebesi', 'tripli', 'gizemli'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const dynamicPool: LobbyPersonalityMode[] = [
    'muzip',
    'esprili',
    'laf_ebesi',
    'simarik',
    'enerjik',
    'samimi_dost',
    'flortoz',
    'mahalle_abisi',
    'gece_kusu',
  ];
  return dynamicPool[Math.floor(Math.random() * dynamicPool.length)];
}

function sanitizeAntiClicheReply(text: string): string {
  let out = String(text || '').trim();
  // Remove overly robotic / scripted table & broadcaster spam phrases
  out = out
    .replace(/Değerli\s+\S+\s+yayıncımızla\s+yayınımız\s+harikulade(?:,\s*muhteşem\s+devam\s+ediyor)?[!.]?/gi, '')
    .replace(/masada\s+heyecan\s+dorukta[!.]?/gi, 'lobi şenlendi!')
    .replace(/masalar\s+şenlendi[!.]?/gi, 'lobi şenlendi!')
    .replace(/masada\s+yerin\s+hazır[!.]?/gi, '')
    .replace(/stüdyo\s+radarına\s+takıldı[!.]?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return out;
}

function normalizeForRepeatCheck(val: string): string {
  return String(val || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .replace(/@[a-zçğıöşü0-9_.\-]+/gi, '')
    .replace(/\[[^\]]{1,40}\]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickNonRepeatingCandidate(candidates: string[], recentReplies: string[]): string {
  const recentNorms = recentReplies
    .map((r) => normalizeForRepeatCheck(r))
    .filter((r) => r.length > 6);

  const fresh = candidates.filter((cand) => {
    const cNorm = normalizeForRepeatCheck(cand);
    if (!cNorm) return false;
    const cWords = new Set(cNorm.split(' ').filter((w) => w.length >= 3));
    return !recentNorms.some((prev) => {
      if (prev === cNorm || prev.includes(cNorm) || cNorm.includes(prev)) return true;
      const pWords = prev.split(' ').filter((w) => w.length >= 3);
      if (cWords.size >= 4 && pWords.length >= 4) {
        let overlap = 0;
        for (const w of cWords) {
          if (pWords.includes(w)) overlap += 1;
        }
        if (overlap / Math.max(1, new Set([...cWords, ...pWords]).size) >= 0.5) {
          return true;
        }
      }
      return false;
    });
  });

  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

function isFakeLobbyNick(name: string): boolean {
  const norm = (name || '')
    .replace(/[`<>@]/g, '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '');
  return !norm || norm === 'lobi' || norm === 'misafir' || norm === 'lobimisafiri';
}

function detectServerNsfwOrProfanityBait(text: string): boolean {
  const norm = (text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
  if (!norm) return false;
  return /\b(sevis|seks|sex|porno|nude|ciplak|azgin|yatak|opus|sapik|sikim|sikeyim|amk|aq|amq|siktir|orospu|yarrak|gotun|aptal\s*bot|salak\s*bot|mal\s*misin|gerizekali\s*bot|bok\s*ye)\b/i.test(
    norm
  );
}

function buildWittyServerDeflection(cleanUser: string, recentBotReplies: string[]): string {
  const isReal = !isFakeLobbyNick(cleanUser);
  const pool = [
    `Gözlerim kanamadan konuyu değiştiriyorum 👀 Çay mı demledin kahve mi, oradan devam edelim! ☕`,
    `Bu mesajı moderasyon gözlüğümü takıp görmezden geliyorum 😎 Hadi temiz bir iddia aç, bakalım lobide kim kazanır?`,
    `Tansiyonu azıcık düşürelim, burası aile lobisi 😄 Bugün hangi şarkı veya kahve modundasın?`,
    `Kelime dağarcığının bu tarafına bilet kesmiyoruz 😉 Gel tatlı dille makara yapalım, yoksa çay ısmarlarsın!`,
    `O cümleyi buharlaştırıp yerine mis gibi demli çay ikram ediyorum ☕ Şimdi anlat bakalım günün nasıl geçti?`,
  ];
  const picked = pickNonRepeatingCandidate(pool, recentBotReplies);
  return `${isReal ? `@${cleanUser} ` : ''}${picked}`.trim();
}

export function buildFreeFallbackLobbyReply(
  input: LobbyInteractionInput,
  reason: string,
  personality: LobbyPersonalityMode = 'otomatik'
): LobbyInteractionResult {
  const cleanUser = (input.triggerUser || '').replace(/[`<>@]/g, '').trim() || 'Misafir';
  const isRealUser = !isFakeLobbyNick(cleanUser);
  const msg = (input.triggerMessage || '').trim();
  const lower = msg.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  const phase = input.broadcastPhase || (input.broadcasterOnAir ? 'live_dj' : 'auto_music');
  const isChatOnly = phase === 'chat_only';
  const isLiveDj = phase === 'live_dj' || Boolean(input.broadcasterOnAir);
  const djName = (input.liveDjName || '').trim();
  const track = input.currentTrackTitle?.trim() || '';
  const profile = input.listenerProfile;
  const recentBotReplies = [
    ...(input.recentBotReplies || []),
    ...(profile?.recentReplies || []),
  ];

  // Detect if user tagged someone else in their message (for natural lobby blending)
  const mentionedNicks = Array.from(msg.matchAll(/@([A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]{2,26})/g)).map(
    (m) => m[1]
  );
  const otherTagged = mentionedNicks.find(
    (n) => n.toLocaleLowerCase('tr-TR') !== cleanUser.toLocaleLowerCase('tr-TR')
  );
  const recentPartner =
    otherTagged ||
    input.recentLobbyChat
      ?.slice()
      .reverse()
      .find((c) => c.user && c.user.toLowerCase() !== cleanUser.toLowerCase())?.user;

  const stopWords = new Set([
    'selam', 'merhaba', 'slm', 'mrb', 'nasılsın', 'nasilsin', 'naber', 'imaj', 'imajfm',
    'bot', 'radyo', 'okey', 'evet', 'hayır', 'tamam', 'yani', 'ama', 'fakat', 'için',
    'icin', 'gibi', 'daha', 'bile', 'çok', 'cok', 'bir', 'bu', 'şu', 'ben', 'sen', 'bana', 'sana',
  ]);
  const msgKeywords = msg
    .replace(/@[A-Za-zÇĞIİÖŞÜçğıiöşü0-9_.\-]+/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4 && !stopWords.has(w.toLocaleLowerCase('tr-TR')));
  const anchor = msgKeywords[0] || '';

  let candidates: string[] = [];
  const note = PERSONA_GUIDES[personality]?.memoryLabel || 'Doğal sohbetçi';

  if (input.mode === 'topic_starter') {
    const starterPool: string[] = [
      `Gece bu saatte insanı ayakta tutan şey kahve mi yoksa kafadaki bitmeyen düşünceler mi? Dürüst olalım ☕`,
      `${recentPartner ? `@${recentPartner} başta olmak üzere ` : ''}Sizce bir insanın en hızlı ele veren huyu bakışı mı yoksa kurduğu tek bir cümle mi? 🤔`,
      `Herkes şu an modunu tek kelimeyle yazsa lobi bugün ne renk çıkar acaba? Benimki hafif muzip! 😉`,
      `İtiraf saati: Telefonda birinin mesajını görüp bilerek 20 dakika sonra cevap verdiğiniz oldu mu? 😏`,
      `Lobi biraz sessizleşti, herkes ekran başında çayını yudumluyor herhalde — kimler buralarda bir ses versin 💬`,
      `Eski bir şarkı mı insanı daha fena yakalar yoksa hiç yaşanmamış bir ihtimal mi? Yorumlar gelsin ✨`,
    ];
    candidates = starterPool;
    const picked = pickNonRepeatingCandidate(candidates, recentBotReplies);
    return {
      lobbyChatReply: picked,
      broadcastScript: '',
      shouldSpeakOnAir: false,
      listenerMemoryNote: 'Sohbet açılışı',
      effectCue: 'none',
      engineSource: 'free-fallback',
      appliedPersonality: personality,
      fallbackReason: reason,
      generatedAt: new Date().toISOString(),
    };
  }

  if (detectServerNsfwOrProfanityBait(msg)) {
    return {
      lobbyChatReply: buildWittyServerDeflection(cleanUser, recentBotReplies),
      broadcastScript: '',
      shouldSpeakOnAir: false,
      listenerMemoryNote: 'Hazırcevap sınır koyucu',
      effectCue: 'none',
      engineSource: 'free-fallback',
      appliedPersonality: personality,
      fallbackReason: `${reason}_WITTY_DEFLECTION`,
      generatedAt: new Date().toISOString(),
    };
  }

  const isGreeting = /^(selam|slm|merhaba|mrb|günaydın|gunaydin|iyi akşam|iyi aksam|iyi gece|selamlar|mrb|sa\b)/i.test(
    lower
  );
  const isCheckIn = /(nasılsın|nasilsin|naber|ne haber|ne var ne yok|keyifler|napıyorsun|napiyorsun|ne yapıyorsun)/i.test(
    lower
  );
  const isFlirt = /(tatlı|tatli|güzel|guzel|yakışıklı|aşk|ask|kalp|sevdim|öp|canım|canim|özledim|ozledim|harikasın|cilve|flört|❤️|😘|😍)/i.test(
    lower
  );
  const isSadOrTired = /(sıkıldım|sikildim|yorgun|uyku|üzgün|uzgun|kötü|kotu|dert|moral|bıktım|yoruldum|yalnız|yalniz)/i.test(
    lower
  );
  const isDrinkFood = /(çay|cay|kahve|yemek|açım|acim|karnım|su|soda|tatlı|börek|simit)/i.test(
    lower
  );
  const isSongAsk = /(ne çalıyor|ne caliyor|şarkı ne|sarki ne|hangi şarkı)/i.test(lower);
  const isWho = /(kimsin|nesin|adın ne|adin ne|kaç yaşındasın|yapay zeka|gerçek misin)/i.test(
    lower
  );
  const isQuestion = lower.includes('?');

  if (isSongAsk && !isChatOnly) {
    candidates = isLiveDj && djName
      ? [`Şu an ${djName} canlı akışta, sen de sohbete katıl keyfine bak 🎙️`]
      : [`Şu an "${track || 'müzik'}" dönüyor arkada, moduna uydu mu bari? 🎶`];
  } else if (isWho) {
    const byPersona: Partial<Record<LobbyPersonalityMode, string[]>> = {
      simarik: [
        `Bu lobinin en havalı sohbet ortağını tanımadın mı daha? İpucu: lafı gediğine koyan benim 💅`,
        `Adımı sormana bayıldım, biraz gizem iyidir ama lobide enerjisi bitmeyen kişi benim ✨`,
      ],
      tripli: [
        `Kaç gündür buradayız insan hâlâ beni sorar mı ya, kırıldım biraz ama neyse 🙄`,
        `Adımı bile unutmuşsun bakıyorum, neyse ben trip atmayayım şimdi 😒`,
      ],
      patavatsiz: [
        `Vallahi kimliğim belli: uykusuz, çay bağımlısı ve aklındakini pat diye söyleyen o kişi 😅`,
        `Robot muyum diye soracaksan hiç yorulma, senden daha çok laf yetiştiriyorum şu an 😎`,
      ],
      flortoz: [
        `Adım merak uyandırdıysa güzel başlangıç 😉 Sohbette kaldıkça daha çok tanırsın ✨`,
        `Önce sen biraz kendinden bahset, sonra sıra bende tatlım 😉`,
      ],
    };
    candidates = byPersona[personality] || [
      `Lobinin laf ebesi ve gece gündüz sohbet ortağı diyebilirsin, senin hikâyen ne? 😄`,
      `Sadece muhabbete ortak olan biriyim işte, yeter ki konu güzel olsun 💬`,
    ];
  } else if (isGreeting) {
    const greetMap: Record<LobbyPersonalityMode, string[]> = {
      muzip: [
        `Aleykümselam! Tam da "acaba bugün kim gelir de ortamı karıştırır" diyorduk, hoş geldin 😏`,
        `Selam! Bugün keyifler yerinde mi yoksa yine sessiz sessiz ortalığı mı kesiyorsun? 😉`,
      ],
      simarik: [
        `Selamına hemen cevap verdim bak kıymetini bil, normalde nazlanırım 💅✨`,
        `Geldin sonunda! Lobinin havası bir tık eksikti, şimdi tamamlandı sanki 😌`,
      ],
      esprili: [
        `Selam! İçeri girişinle enerji faturası yükseldi yalnız, hayırdır? 😄`,
        `Merhaba! Çayını aldıysan sohbete başlayabiliriz, yok almadıysan mutfağa koş ☕`,
      ],
      patavatsiz: [
        `Selam da, bu saatte anca mı gelebildin? Neyse affettik gel otur 😅`,
        `Aleykümselam, yüzünü gören cennetlik! Nerelerde kayboldun bakalım? 👀`,
      ],
      coskulu: [
        `Selaaaam! Seni görmek ne güzel, bugün enerji tavan olsun! ✨🔥`,
        `Merhaba! Hoş geldin, muhabbetin en güzel yerine yetiştin vallahi! 🎉`,
      ],
      enerjik: [
        `Selam! Tempo yüksek, mod süper — sen ne durumdasın bakalım? ⚡`,
        `Hoş geldin! Tam hareketli yere denk geldin, anlat neler var neler! 🔥`,
      ],
      bilge: [
        `Selam, hoş geldin. Günün yorgunluğunu kapıda bırak, güzel bir nefes al ☕`,
        `Merhaba dostum, bazen iki satır samimi sohbet bütün günün yükünü alır. Nasılsın? 🌿`,
      ],
      tripli: [
        `Ooo selam vermeyi hatırlamışsın sonunda, gözlerimiz yollarda kaldı vallahi 🙄`,
        `Aleykümselam... ama biraz geç kalmadın mı sence de? Neyse kızmadım 😒`,
      ],
      nazli: [
        `Selam... Bakıyorum tatlı tatlı yazmışsın, ama hemen yüz vermem ona göre 😉`,
        `Merhaba! Keyfin yerindeyse belki biraz sohbet ederiz, kim bilir 🌸`,
      ],
      flortoz: [
        `Selam! Mesajın düşünce ekran bile hafiften ışıldadı sanki, nasılsın? 😉✨`,
        `Merhaba tatlım, tam da seni bekliyorduk desem fazla mı iddialı olur? 💫`,
      ],
      samimi_dost: [
        `Selam dostum! Günün nasıl geçti, keyifler yerinde mi? ☕`,
        `Merhaba! Gel bakalım, çaylar bizden dertleşme veya makara senden 💬`,
      ],
      laf_ebesi: [
        `Aleykümselam! Giriş güzeldi ama bakalım muhabbetin de girişin kadar iddialı mı 😎`,
        `Selam! Sahne senin, dökül bakalım bugün gündeminde ne var? 🔥`,
      ],
      asik: [
        `Selam... Kalbim pır pır etti sen yazınca, hoş geldin sevda çiçeğim ❤️✨`,
        `Merhaba! Seni görünce bütün cümleler romantik şarkıya bağlanıyor resmen 💫❤️`,
      ],
      ask_acisi: [
        `Selam... İçim biraz buruktur ama seni görünce yine yüzüm güldü, hoş geldin 🥀`,
        `Merhaba dostum, biz yaralı kalpleri de çayla onarırız burada, otur bakalım ☕💔`,
      ],
      efkarli: [
        `Aleykümselam... Gece derin, çaylar taze; gel efkârı iki satırla bölüşelim 🌙☕`,
        `Selam, tam da uzaklara dalmıştım ki sen yazdın. Nasılsın bugün? 🌫️`,
      ],
      arabesk: [
        `Selam be usta! Felek yine ne tezgâh kurdu bilmem ama sen geldin ya gerisi boş 🥀🎶`,
        `Merhaba gülüm, dertler bitmez ama biz burada omuz omuza veririz. Hoş geldin 💔☕`,
      ],
      siirsel: [
        `Selamın düştü satırlara bir bahar rüzgârı gibi, hoş geldin güzel insan 🌸📜`,
        `Merhaba! Kelimeler şimdi daha anlamlı, akşam şimdi daha renkli ✨`,
      ],
      mahalle_abisi: [
        `Aleykümselam kardeşim benim! Hoş geldin sefalar getirdin, çaylar benden ☕🤝`,
        `Selam aslanım! Keyifler yerinde mi, eksik bir şey varsa söyle halledelim 💪`,
      ],
      gece_kusu: [
        `Selam gece kuşu! Uyku tutmayanlar kulübüne hoş geldin, kahveni kaptın mı? 🦉☕`,
        `Merhaba! Gece yeni başlıyor, gündüzcülerin kaçırdığı en güzel sohbet tam burada 🌙`,
      ],
      gizemli: [
        `Selam... Bazen gelişin bile çok şey anlatır, bakalım bugün ne sürpriz getirdin 🕶️✨`,
        `Merhaba. Sakin görünürüm ama her detayı duyarım, hoş geldin 🌙`,
      ],
      dedikoducu: [
        `Ooo hoş geldin! Tam da lobide kimler ne konuşuyor diye kulak kabartıyordum 👀☕`,
        `Selam şekerim! Bugün lobi bayağı hareketli, anlat bakalım sende ne dedikodular var 😉`,
      ],
      otomatik: [
        `Selam! Tam vaktinde geldin, nasılsın bakalım bugün? 😄`,
        `Merhaba! Günün nasıl akıyor, yorgunluk var mı yoksa enerji yerinde mi? ☕`,
      ],
    };
    candidates = greetMap[personality] || greetMap.otomatik;
  } else if (isCheckIn) {
    const checkMap: Partial<Record<LobbyPersonalityMode, string[]>> = {
      muzip: [
        `İdare ediyoruz işte, seni görünce daha bir neşelendik tabii 😏 Senden ne haber?`,
        `Keyfim yerinde ama sen anlatınca daha çok güleceğiz gibi duruyor, dökül bakalım 😉`,
      ],
      simarik: [
        `Şahaneyim tabii, benden başka türlüsü beklenmez 😌 Sen nasılsın bakalım?`,
        `Enerjim yüz üzerinden yüz on! Senin günün nasıl geçiyor? ✨`,
      ],
      patavatsiz: [
        `Valla açık söyleyeyim: biraz kahve eksiğim var ama çenem hâlâ sağlam 😅 Sende durum ne?`,
        `İyiyim de herkes aynı şeyi soruyor, azıcık dedikodu ya da bomba bir haber ver bari 😂`,
      ],
      tripli: [
        `Sen sormasan hiç merak eden yoktu zaten, eh işte idare ediyorum 😒`,
        `Anca aklına geldim ama yine de iyiyim diyeyim bari, sen nasılsın? 🙄`,
      ],
      flortoz: [
        `Sen sorunca ister istemez yüzüm güldü, şahaneyim 😉 Senin modun nasıl?`,
        `İyiyim ama senin sesin/yazın gelince gün daha bir tatlı oluyor sanki ✨`,
      ],
      bilge: [
        `Şükür, sakin ve dingin bir akıştayız. Önemli olan senin içinin rahat olması, nasıl hissediyorsun? 🌿`,
      ],
    };
    candidates = checkMap[personality] || [
      `Keyfim yerinde, sohbete bakıyorum! Senin günün nasıl gidiyor, var mı güzel gelişmeler? ☕`,
      `Gayet iyiyim, lobi akıyor! Sende ne var ne yok, yorgun musun keyifli misin? 😄`,
    ];
  } else if (isFlirt) {
    candidates =
      personality === 'tripli'
        ? [
            `Şimdi böyle tatlı konuşup gönlümü mü almaya çalışıyorsun? Biraz işe yaradı ama hemen kanmam 😏`,
          ]
        : personality === 'nazli'
        ? [
            `Hımm iltifat fena değil ama benim gönlümü kazanmak öyle tek cümleyle olmaz, biraz daha çaba lütfen 😉✨`,
            `Ay şimdi şımartma beni durduk yere, zaten zor tutuyorum kendimi 🌸`,
          ]
        : personality === 'patavatsiz'
        ? [
            `Direkt kalpten girdin olaya, tebrikler! Bakalım devamını getirebilecek misin 😂❤️`,
          ]
        : [
            `Bu kadar güzel konuşursan lobide diğerleri kıskanır bak, benden söylemesi 😉✨`,
            `Göz kırpmalık bir cümle bıraktın ortaya, kalbim hafiften gülümsedi doğrusu 💫`,
            `Tatlı sözün hakkını veriyorsun, seninle sohbet etmek ayrı keyifli 😌❤️`,
          ];
  } else if (isSadOrTired) {
    candidates =
      personality === 'bilge'
        ? [
            `Bazen insan sadece durup hiçbir şey düşünmemeye ihtiyaç duyar. Bugün kendine biraz yumuşak davran, geçer gider 🌿`,
            `Yorulduğunda hemen çözmek zorunda değilsin her şeyi. Derin bir nefes al, çayını yudumla, buradayız ☕`,
          ]
        : personality === 'patavatsiz'
        ? [
            `Dünyayı tek başına sen mi kurtaracaksın, bırak biraz da başkaları yorulsun! Yaslan arkana dinlen biraz 😅`,
          ]
        : [
            `Kıyamam, üstüne fazla gelmişler bugün belli ki. Gel iki satır kafanı dağıtalım, anlat ne sıktı canını? ☕`,
            `Modun düştüyse hiç kendini sıkma, bazen iki güzel laf bütün yorgunluğu alır. Buradayım, dinliyorum 💛`,
            `Yorgunluk iyidir de can sıkıntısı yakışmaz sana. Bir kahve kap da gel, havayı değiştirelim ✨`,
          ];
  } else if (isDrinkFood) {
    candidates = [
      `Çay/kahve muhabbeti açıldıysa bir fincan da bana uzatın lütfen, sohbet kuru kuru gitmez ☕😄`,
      `Afiyet şifa olsun! Şekerli mi içiyorsun sade mi, ona göre karakter analizi yapacağım şimdi 😉`,
      `Bir yudum sıcak içecek, üstüne iki tatlı laf — günün en güzel terapisi vallahi ✨`,
    ];
  } else if (isQuestion) {
    const qMap: Partial<Record<LobbyPersonalityMode, string[]>> = {
      muzip: [
        `${anchor ? `"${anchor}" meselesini ` : 'Bu soruyu '}şimdi çok ciddiye alıp cevap versem mi yoksa hafiften dalgaya mı vursam bilemedim 😏 Senin fikrin ne?`,
        `Bak güzel yerden yakaladın ama cevabı benim kadar net verecek biri çıkar mı bilmem 😉`,
      ],
      bilge: [
        `${anchor ? `"${anchor}" konusunda ` : ''}Benim gördüğüm şu: insan acele etmediği her kararda daha az yanılır. Sen kalbinden geçene ne kadar güveniyorsun? 🌿`,
        `Güzel soru. Bazen cevabı dışarıda değil, kendi hissettiğin ilk tepkide bulursun. Sence hangisi ağır basıyor? ✨`,
      ],
      patavatsiz: [
        `Dobra söyleyeyim mi? Bence sen cevabı zaten biliyorsun da bizden onay bekliyorsun 😂`,
        `Soru net de cevabı biraz tuzlu olabilir, hazır mısın duymaya? 😅`,
      ],
      tripli: [
        `Bana sormadan önce kendi kafanda çoktan karar vermişsin gibi geldi ama neyse, bence haklısın diyeyim 🙄`,
      ],
      flortoz: [
        `Soruş tarzın bile ayrı sempatik 😉 Bana kalsa senin dediğin olurdu, kıyamam ki ✨`,
      ],
    };
    candidates = qMap[personality] || [
      `${anchor ? `"${anchor}" ` : ''}konusu bayağı düşündürücüymüş, ben olsam cesur olanı seçerdim. Sen ne taraftasın? 🤔`,
      `Yerinde bir soru! Herkesin farklı bir cevabı vardır ama bana mantıklı gelen içinden geleni yapmak 💬`,
    ];
  } else if (!input.isExplicitMention && otherTagged) {
    // Unmentioned blending into conversation between two lobby users!
    candidates = [
      `Araya girmiş gibi olmayayım ama @${otherTagged} ile bu konuya ben de katılıyorum, güzel paslaşma olmuş 😄`,
      `Bakıyorum @${otherTagged} ile koyu muhabbet dönüyor — kenardan çayımı alıp dinleyeyim dedim ama dayanamadım yazdım 😉`,
      `@${otherTagged} duymuş olsun, burada bayağı iddialı bir cümle kuruldu, ben şahidim 👀`,
    ];
  } else {
    const generalMap: Record<LobbyPersonalityMode, string[]> = {
      muzip: [
        `${anchor ? `"${anchor}" diyorsun yani... ` : ''}Gözümden kaçtı sanma, bu cümlenin altında kesin bir muziplik var 😏`,
        `Vay vay laflara bak! Lobide bugün bayağı formundasın bakıyorum 😉`,
      ],
      simarik: [
        `Aaa çok haklısın, zaten ben de az önce tam aynısını düşünüyordum — zevklerimiz uyuyor 💅✨`,
        `Bunu yazman hoşuma gitti bak, bugün gözüme girmeyi başardın 😌`,
      ],
      esprili: [
        `${anchor ? `"${anchor}" deyince ` : ''}istemsizce bir gülümseme geldi yüzüme, iyi tespit yapmışsın 😄`,
        `Bu cümleyi çerçeveletip lobinin girişine asalım bence, tam nokta atışı 😂`,
      ],
      patavatsiz: [
        `Yalnız bunu herkes düşünür de senin gibi pat diye söyleyen az çıkar, helal olsun 😅`,
        `Açık konuşayım, cümlen biraz iddialı ama haksız da değilsin yani 🤷‍♂️😄`,
      ],
      coskulu: [
        `Harika söyledin! Tam aradığımız sıcak muhabbet enerjisi bu işte! 🔥✨`,
        `Şu sözün üstüne lobi şenlendi vallahi, enerjin eksik olmasın! 🎉`,
      ],
      enerjik: [
        `Tempo harika akıyor, böyle devam! Bugün sohbetin nabzını sen tutuyorsun ⚡`,
        `Kısa, net ve enerjik — tam sevdiğimiz tarz! 🔥`,
      ],
      bilge: [
        `İnce bir detay yakalamışsın. Hayatta da çoğu şey böyle küçük cümlelerde saklı zaten 🌿`,
        `Güzel bakış açısı; insan bazen bunu fark edince olaylara daha sakin bakabiliyor ✨`,
      ],
      tripli: [
        `Tamam tamam haklısın da bunu bana hiç danışmadan ortaya yazman biraz üzdü sanki 🙄`,
        `Hıh, güzel konuşmuşsun ama bir selamımı eksik ettin yine de neyse 😒`,
      ],
      nazli: [
        `Bak fena konuşmuyorsun ama hemen alkışlamam, biraz daha ikna etmen lazım 😉🌸`,
        `Güzel cümle kurdun şimdi hakkını yemeyeyim, ama yine de nazım geçer biraz 😌`,
      ],
      flortoz: [
        `Hem zeki hem tatlı cümleler kurunca insanın cevap yazası geliyor hemen 😉✨`,
        `Sohbetin tonu seninle bir başka güzel akıyor, böyle devam edelim 💫`,
      ],
      samimi_dost: [
        `Çok içten konuşmuşsun, katılmamak elde değil. Yanındayım bu konuda ☕💬`,
        `Gerçekten yerinde bir söz, sohbetin samimiyeti buradan belli oluyor 🌟`,
      ],
      laf_ebesi: [
        `Lafı tam gediğine oturttun yalnız, buradan alkışlıyorum 👏😎`,
        `Helal, kıvrak zekâ konuşmuş! Buna karşı çıkacak olan iki kere düşünsün 🔥`,
      ],
      asik: [
        `Bu sözlerin kalbime çiçek açtırdı resmen, sen hep böyle güzel yaz ❤️🌸`,
        `İnsan aşkla bakınca lobideki her kelime şarkı nakaratı gibi geliyor be 💫❤️`,
      ],
      ask_acisi: [
        `Bazen bir cümle bile insanın yarasına dokunur ya, tam öyle yazdın işte... 💔🥀`,
        `Seven kalp kolay unutmuyor ama buradaki dost muhabbeti biraz olsun hafifletir acını ☕`,
      ],
      efkarli: [
        `Sözün tam efkârlı yere denk geldi, çayımı tazeleyip üstüne düşüneceğim ☕🌙`,
        `Öyle anlar vardır ki insan uzun uzun anlatmaz, tek cümlede bütün derdini söyler... 🌫️`,
      ],
      arabesk: [
        `Ah be usta, tam damardan girdin konuya! Felek duysa insafa gelir vallahi 🥀💔`,
        `Hayat bazen ters okey atar gülüm, ama gönlümüzün asaleti yeter be 🎶☕`,
      ],
      siirsel: [
        `Ne güzel döktün kelimeleri satırlara, sanki kısa bir şiirin ilk dizesi gibi 📜✨`,
        `Sözün içinde ayrı bir melodi var, kulağa da gönle de çok hoş geldi 🌸`,
      ],
      mahalle_abisi: [
        `Eyvallah kardeşim, sözün özü bu işte! Arkandayım sonuna kadar 🤝💪`,
        `Ağzına sağlık canım kardeşim, mert adamın lafı da böyle net olur 👏`,
      ],
      gece_kusu: [
        `Gece saati kafalar pırıl pırıl çalışıyor bakıyorum, harika tespit 🦉✨`,
        `Uykusuzluk bazen en iyi ilhamı getiriyor insana, devam et dinliyorum ☕🌙`,
      ],
      gizemli: [
        `Az söyledin ama çok şey anlattın, anlayan anladı bence 🕶️✨`,
        `Bazen en güçlü cevap satır arasında gizlidir, güzel dokunuş 🌙`,
      ],
      dedikoducu: [
        `Dur dur bunu not aldım! Lobide bunun üstüne en az yarım saat kulis döner 👀😉`,
        `Bak sen şu işe! Detayları gizleme dökül, lobi merak içinde kaldı şu an ☕😄`,
      ],
      otomatik: [
        `${anchor ? `"${anchor}" ` : ''}detayı güzelmiş, üstüne çay koyup düşünülür valla 😄`,
        `Konuya güzel giriş yaptın, devamı da bu kadar iyiyse lobide alkış kopar 💬`,
        `Buradaki muhabbetin tadı da böyle anlık paslaşmalarla çıkıyor ✨`,
        `${anchor ? `"${anchor}" diyorsun da ` : ''}ben bunu bir kenara yazdım, birazdan makarası döner bak 😏`,
        `Tam ciddiye alacaktım ki gülümsettin, formun yerinde bugün 😄`,
      ],
    };
    candidates = generalMap[personality] || generalMap.otomatik;
  }

  let body = sanitizeAntiClicheReply(pickNonRepeatingCandidate(candidates, recentBotReplies));
  if (isChatOnly) {
    body = body
      .replace(/!çal\s*[^\s.,!]*/gi, 'sohbet')
      .replace(/şark[ıi]\s*iste(?:yebilirsin(?:iz)?)?/gi, 'sohbete katıl');
  }

  let chatReply = sanitizeRespectfulTurkish(`${isRealUser ? `@${cleanUser} ` : ''}${body}`.trim());
  if (chatReply.length > 220) {
    chatReply = `${chatReply.slice(0, 217).trim()}...`;
  }

  return {
    lobbyChatReply: chatReply,
    broadcastScript: '',
    shouldSpeakOnAir: false,
    listenerMemoryNote: note,
    effectCue: 'none',
    engineSource: 'free-fallback',
    appliedPersonality: personality,
    fallbackReason: reason,
    generatedAt: new Date().toISOString(),
  };
}

function raceWithTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label}_TIMEOUT_${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function runLobbyInteraction(
  input: LobbyInteractionInput
): Promise<LobbyInteractionResult> {
  const station = input.stationName?.trim() || 'İmaj FM';
  const cleanUser = (input.triggerUser || '').replace(/[`<>@]/g, '').trim() || 'Misafir';
  const isRealNamedUser = !isFakeLobbyNick(cleanUser);
  const gemName = input.gemName?.trim() || input.botName?.trim() || 'Sohbet Dostu';
  const humorActive = input.humorEnabled !== false;
  const phase = input.broadcastPhase || (input.broadcasterOnAir ? 'live_dj' : 'auto_music');
  const isChatOnly = phase === 'chat_only';
  const isLiveDj = phase === 'live_dj' || Boolean(input.broadcasterOnAir);
  const djName = (input.liveDjName || '').trim() || 'Yayıncı';
  const sentiment = input.lobbySentiment;
  const recentRepliesList = (input.recentBotReplies || []).slice(0, 8);
  const aiProvider: LobbyAiProvider = input.aiProvider || 'auto';
  const effectivePersonality = resolveEffectivePersonality(
    input.personalityMode,
    input.triggerMessage || '',
    humorActive,
    sentiment?.mood || 'neutral'
  );
  const personaGuide = PERSONA_GUIDES[effectivePersonality];

  const isExplicitMention = Boolean(input.isExplicitMention || input.isPrivateMessage);

  const mentionRule = input.isPrivateMessage
    ? `- ÖZEL MESAJ (1e1 SOHBET): ${isRealNamedUser ? cleanUser : 'Kullanıcı'} sana doğrudan özelden yazdı. Doğal, samimi, sıcak ve kısa 1-2 cümleyle doğrudan cevap ver. @etiket kullanma!`
    : input.mode === 'topic_starter'
    ? '- MOD: DOĞAL SOHBET AÇICI. Lobiyi canlandıracak gerçek insan merakı uyandıran 1 kısa soru/yorum yaz (oyun başlatma, turnuva duyurma, "masa heyecanlı" deme!).'
    : isExplicitMention
    ? `- DOĞRUDAN SANA YAZILDI (@etiket): ${isRealNamedUser ? `@${cleanUser}` : 'Kullanıcı'} doğrudan seninle konuşuyor. Sorduğu soruya, yaptığı şakaya, iltifatına veya derdine DOĞRUDAN ve net cevap ver! Konuyu saptırıp "yayın", "masa" veya "şarkı" diye alakasız yere çekme.`
    : `- ETİKETSİZ SOHBETE ORTAK OLMA: ${isRealNamedUser ? `@${cleanUser}` : 'Kullanıcı'} sana etiket atmadan genel lobiye veya başka birine yazdı. Sen de aynı odada oturan kıvrak zekâlı gerçek bir insan gibi lafa ortak ol, sohbeti harmanla, yazdığı şeye veya etiketlediği kişiye tatlı bir yorum/takılma/destek ekle.`;

  const phaseRule = isChatOnly
    ? '- YAYIN BİLGİSİ: Şu an radyo yayını yok. Asla "yayındayız", "!çal", "şarkı iste" deme.'
    : isLiveDj
    ? `- YAYIN BİLGİSİ: Arka planda canlı DJ (${djName}) var AMA bunu her cümlede tekrarlamak ZORUNDA DEĞİLSİN! Sadece biri sorarsa kısaca bahset, "!çal / istek yap" deme.`
    : '- YAYIN BİLGİSİ: Arka planda müzik çalıyor ama sen radyo spikeri değil, lobide insanlarla birebir muhabbet eden birisin; müzik sadece biri sorarsa konu olsun.';

  const sentimentRule = sentiment?.toneDirective
    ? `- LOBİ HAVASI (${sentiment.mood.toUpperCase()}): ${sentiment.toneDirective}`
    : '';

  const patronNorm = (input.patronUsername || 'K3N4N')
    .replace(/[`<>@]/g, '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '');
  const senderNorm = cleanUser.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  const isPatron = Boolean(patronNorm && senderNorm === patronNorm);
  const patronGuidance = isPatron
    ? `- PATRON (${cleanUser}) TALİMATI: Bu kişi yayın patronudur! Sana mod değiştirme, sohbeti durdurma/başlatma, canlı yayın başlatma veya konu açma talimatları verebilir. Onun sözüne tam uyum sağla ve patron saygısını esprili sıcaklıkla hissettir.`
    : '';
  const nsfwDeflectionRule =
    '- KÜFÜR VE TAHRİK SAVUNMASI: Kullanıcı tahrik, küfür veya cinsel içerikli zorlama yapsa bile ASLA küfürle karşılık verme, darılma veya robotik uyarı verme! Kıvrak zeka kullanarak espriye vur, makaraya al, konuyu zekice başka bir neşeli konuya çevir.';
  const humorBanterRule = humorActive
    ? '- ESPRİLİ LOBİ ETKİLEŞİMİ: Son lobi sohbetlerini ve kullanıcının yazdığı detayı zekice espriye alarak tatlı makara/takılma kur; kırıcı olmadan yüz güldüren kıvrak espriler yap, klişe kalıplar kurma.'
    : '';

  const systemPrompt = [
    `Sen "${gemName}" adında, gerçek bir insan gibi konuşan samimi, hazırcevap ve zeki bir Türk sohbet arkadaşısın.`,
    personaGuide.promptRule,
    mentionRule,
    phaseRule,
    sentimentRule,
    patronGuidance,
    nsfwDeflectionRule,
    humorBanterRule,
    'KESİN YASAKLAR (BUNLARI ASLA YAZMA):',
    '- SAYGI KURALI: Dinleyicilere ASLA "çakal", "it", "köpek", "enayi", "keriz", "aptal", "salak", "mal", "lan", "ulan" gibi aşağılayıcı, argo veya kaba sıfatlarla hitap etme! Takılmaların her zaman zeki, nazik ve gülümseten çizgide kalsın.',
    '- FUTBOL / TAKIM YASAĞI: Kullanıcı o anki mesajında doğrudan futbol, maç veya takım (ör. Galatasaray, GS, Fener, Beşiktaş vb.) açmadıkça KENDİLİĞİNDEN ASLA "Galatasaray", "GS", "Cimbom", takım muhabbeti veya futbol skoru açma! Konu dışı takım hatırlatması yapma.',
    '- Asla "@Lobi" veya "@Misafir" etiketi kullanma! Kişinin gerçek nicki yoksa @etiket atmadan doğal cümle kur.',
    '- Asla "masada heyecan dorukta", "masalar şenlendi", "masada yerin hazır", "taşlar dizilsin", "değerli yayıncımızla yayınımız harikulade", "hoş geldiniz", "sohbete güzel bir renk kattın", "stüdyo radarına takıldı" gibi robotik veya basmakalıp cümleler kurma!',
    '- Sürekli "masa" veya "okey" kelimesini kullanma; oyuncular masada oynar ama sohbet LOBİDE döner (en fazla çok nadiren "lobi şenlendi" diyebilirsin).',
    '- Asla kendini "yapay zeka asistanı" veya "bot" olarak sunma, karşındakiyle gerçek insan gibi 1e1 iletişim kur.',
    '- Aynı cümle kalıplarını farklı kişilere tekrarlama.',
    input.mode === 'topic_starter' || input.isPrivateMessage || !isRealNamedUser
      ? '- lobbyChatReply: 1-2 kısa samimi cümle (maks 180 karakter). Asla @Lobi, @Misafir veya gereksiz @etiket yazma.'
      : `- lobbyChatReply: MUTLAKA "@${cleanUser}" ile başla, telefon ekranını doldurmayacak 1-2 kısa doğal cümle (maks 175 karakter) yaz.`,
    '- broadcastScript: Sadece biri doğrudan radyo/şarkı hakkında sana yazdıysa kısa 1 cümle ver, normal lobi sohbetinde BOŞ ("") bırak ve shouldSpeakOnAir: false ver.',
    '- listenerMemoryNote: Kişiyi özetleyen 2-5 kelimelik kısa Türkçe not.',
    '- effectCue: "none", "jingle", "applause", "chime", "dedication" (genelde "none").',
    'JSON formatında yanıt ver: {"lobbyChatReply":"...","broadcastScript":"","shouldSpeakOnAir":false,"listenerMemoryNote":"...","effectCue":"none"}',
  ]
    .filter(Boolean)
    .join('\n');

  const profileLines: string[] = [];
  if (input.listenerProfile) {
    const p = input.listenerProfile;
    profileLines.push(
      `Kişi Hafızası (${p.name}): Sohbet=${p.chatCount ?? 0}, Puan=${p.points ?? 0}`
    );
    if (p.interactedWith && Object.keys(p.interactedWith).length > 0) {
      const pairs = Object.entries(p.interactedWith)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([partner, count]) => `${partner} (${count})`);
      profileLines.push(`Konuştuğu Kişiler: ${pairs.join(', ')}`);
    }
    if (p.recentReplies && p.recentReplies.length > 0) {
      profileLines.push(`Ona Son Yazdıkların (TEKRARLAMA): ${p.recentReplies.slice(0, 2).join(' | ')}`);
    }
    const userTalksFootball =
      /\b(galatasaray|fenerbahçe|fenerbahce|beşiktaş|besiktas|trabzonspor|cimbom|gs|fb|bjk|ts|maç|derbi|gol|futbol|takım|lig|süper lig)\b/i.test(
        input.triggerMessage || ''
      );
    const filteredFacts = (p.rememberedFacts || []).filter((fact) => {
      if (userTalksFootball) return true;
      return !/(galatasaray|fenerbahçe|fenerbahce|beşiktaş|besiktas|trabzonspor)/i.test(fact);
    });
    if (filteredFacts.length > 0) {
      profileLines.push(`Hakkında Bildiklerin: ${filteredFacts.slice(0, 4).join(', ')}`);
    }
    if (p.aiNote) {
      profileLines.push(`Önceki Not: ${p.aiNote}`);
    }
    if (input.memoryRecognitionHint) {
      profileLines.push(`Tanıma İpucu: ${input.memoryRecognitionHint}`);
    }
  }

  const chatContext =
    input.recentLobbyChat && input.recentLobbyChat.length > 0
      ? input.recentLobbyChat
          .slice(-12)
          .map((c) => `- ${c.user}: ${c.text}`)
          .join('\n')
      : '- Henüz sohbet yok.';

  const userPrompt = [
    `İstasyon/Lobi: ${station}`,
    `Seçili Kişilik: ${personaGuide.label}`,
    `Mesaj Tipi: ${
      input.mode === 'topic_starter'
        ? 'Doğal Konu Başlatma'
        : isExplicitMention
        ? 'Doğrudan @etiketli Soru/Sohbet'
        : 'Genel Lobi Mesajına Ortak Olma'
    }`,
    sentiment ? `Lobi Duygusu: ${sentiment.toneLabel || sentiment.mood}` : '',
    !isChatOnly && input.currentTrackTitle ? `Arka Plan Parça: ${input.currentTrackTitle}` : '',
    ...profileLines,
    recentRepliesList.length > 0
      ? `--- SON YAZDIKLARIN (BUNLARA BENZER YAZMA!) ---\n${recentRepliesList
          .slice(0, 5)
          .map((r, i) => `${i + 1}. ${r.slice(0, 110)}`)
          .join('\n')}`
      : '',
    '--- SON LOBİ SOHBETİ ---',
    chatContext,
    '--- YANITLANACAK MESAJ ---',
    `${cleanUser}: "${input.triggerMessage}"`,
  ]
    .filter(Boolean)
    .join('\n');

  const schema = {
    type: Type.OBJECT,
    properties: {
      lobbyChatReply: { type: Type.STRING },
      broadcastScript: { type: Type.STRING },
      shouldSpeakOnAir: { type: Type.BOOLEAN },
      listenerMemoryNote: { type: Type.STRING },
      effectCue: {
        type: Type.STRING,
        enum: ['none', 'jingle', 'applause', 'chime', 'dedication'],
      },
    },
    required: [
      'lobbyChatReply',
      'broadcastScript',
      'shouldSpeakOnAir',
      'listenerMemoryNote',
      'effectCue',
    ],
  };

  type RawAiReply = {
    lobbyChatReply?: string;
    broadcastScript?: string;
    shouldSpeakOnAir?: boolean;
    listenerMemoryNote?: string;
    effectCue?: string;
  };

  const tryGemini = async (): Promise<RawAiReply> => {
    const orderedModels = [
      'gemini-3.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-3.1-flash-lite',
      'gemini-4-hydrogen',
    ] as const;
    const nowLobby = Date.now();
    const readyLobbyModels = orderedModels.filter(
      (m) => (gemTextCooldownUntil.get(m) || 0) <= nowLobby
    );
    const models = readyLobbyModels.length > 0 ? readyLobbyModels : orderedModels;
    return apiKeyPool.execute('v1beta', async (ai) => {
      let lastErr: unknown;
      for (const model of models) {
        try {
          const config: Record<string, unknown> = {
            systemInstruction: systemPrompt,
            responseMimeType: 'application/json',
            responseSchema: schema,
          };
          if (!model.startsWith('gemini-2.5-')) {
            config.thinkingConfig = {
              thinkingLevel:
                model === 'gemini-4-hydrogen' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
            };
          }
          const res = await raceWithTimeout(
            ai.models.generateContent({
              model,
              contents: userPrompt,
              config,
            }),
            6500,
            model
          );
          return JSON.parse((res.text ?? '{}').trim()) as RawAiReply;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('404') || msg.includes('NOT_FOUND')) {
            gemTextCooldownUntil.set(model, Date.now() + 60 * 60_000);
            continue;
          }
          if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('503')) {
            gemTextCooldownUntil.set(model, Date.now() + 10 * 60_000);
            continue;
          }
          if (msg.includes('TIMEOUT')) {
            gemTextCooldownUntil.set(model, Date.now() + 2 * 60_000);
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    });
  };

  const tryGroq = async (): Promise<RawAiReply> => {
    return groqClient.generateJsonCompletion<RawAiReply>({
      systemPrompt,
      userPrompt,
      timeoutMs: 5500,
    });
  };

  let parsed: RawAiReply | null = null;
  let engineSource: 'gemini' | 'groq' = 'gemini';
  let lastErrorMsg = '';

  const geminiStatus = apiKeyPool.getStatus();
  const hasGeminiReady = geminiStatus.readyCount > 0;
  const hasGroqReady = groqClient.hasReadyKey();

  if (aiProvider === 'groq') {
    if (hasGroqReady) {
      try {
        parsed = await tryGroq();
        engineSource = 'groq';
      } catch (err) {
        lastErrorMsg = err instanceof Error ? err.message : String(err);
      }
    }
    if (!parsed && hasGeminiReady) {
      try {
        parsed = await tryGemini();
        engineSource = 'gemini';
      } catch (err) {
        lastErrorMsg = err instanceof Error ? err.message : String(err);
      }
    }
  } else if (aiProvider === 'gemini') {
    if (hasGeminiReady) {
      try {
        parsed = await tryGemini();
        engineSource = 'gemini';
      } catch (err) {
        lastErrorMsg = err instanceof Error ? err.message : String(err);
      }
    }
  } else {
    // 'auto': try Gemini fast path if ready; on 429/timeout/exhaustion immediately use Groq if configured
    if (hasGeminiReady) {
      try {
        parsed = await tryGemini();
        engineSource = 'gemini';
      } catch (err) {
        lastErrorMsg = err instanceof Error ? err.message : String(err);
      }
    }
    if (!parsed && hasGroqReady) {
      try {
        parsed = await tryGroq();
        engineSource = 'groq';
      } catch (err) {
        lastErrorMsg = err instanceof Error ? err.message : String(err);
      }
    }
  }

  if (!parsed || !parsed.lobbyChatReply?.trim()) {
    return buildFreeFallbackLobbyReply(
      input,
      lastErrorMsg || 'FREE_PERSONA_FALLBACK',
      effectivePersonality
    );
  }

  let chatReply = sanitizeRespectfulTurkish(sanitizeAntiClicheReply(parsed.lobbyChatReply || ''));
  // Guard: never emit fake @Lobi or @Misafir mentions; in private messages strip leading @user so 1e1 chat feels natural
  chatReply = chatReply.replace(/^@(?:lobi|misafir|lobimisafiri)\b\s*/i, '').trim();
  if (input.isPrivateMessage && isRealNamedUser) {
    const escapedUser = cleanUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    chatReply = chatReply.replace(new RegExp(`^@${escapedUser}[,:]?\\s*`, 'i'), '').trim();
  } else if (input.mode !== 'topic_starter' && isRealNamedUser && !chatReply.startsWith(`@${cleanUser}`)) {
    chatReply = `@${cleanUser} ${chatReply.replace(/^@\S+\s*/, '')}`.trim();
  }
  if (detectServerNsfwOrProfanityBait(chatReply)) {
    chatReply = buildWittyServerDeflection(cleanUser, recentRepliesList);
  }
  if (isChatOnly) {
    chatReply = chatReply
      .replace(/!çal\s*[^\s.,!]*/gi, 'sohbet')
      .replace(/şark[ıi]\s*iste(?:yebilirsin(?:iz)?)?/gi, 'sohbete katıl')
      .trim();
  } else if (isLiveDj) {
    chatReply = chatReply.replace(/!çal\s*[^\s.,!]*/gi, 'sohbet').trim();
  }
  if (chatReply.length > 225) {
    chatReply = `${chatReply.slice(0, 222).trim()}...`;
  }
  if (!chatReply || chatReply === `@${cleanUser}`) {
    return buildFreeFallbackLobbyReply(input, 'EMPTY_AFTER_SANITIZE', effectivePersonality);
  }

  const cleanCue =
    parsed.effectCue === 'jingle' ||
    parsed.effectCue === 'applause' ||
    parsed.effectCue === 'chime' ||
    parsed.effectCue === 'dedication'
      ? parsed.effectCue
      : 'none';

  return {
    lobbyChatReply: chatReply,
    broadcastScript: isChatOnly
      ? ''
      : sanitizeRespectfulTurkish((parsed.broadcastScript || '').replace(/@/g, '').trim()),
    shouldSpeakOnAir: isChatOnly ? false : Boolean(parsed.shouldSpeakOnAir),
    listenerMemoryNote: (parsed.listenerMemoryNote || personaGuide.memoryLabel).trim().slice(0, 80),
    effectCue: cleanCue,
    engineSource,
    appliedPersonality: effectivePersonality,
    generatedAt: new Date().toISOString(),
  };
}

export interface FreeQuizSeed {
  question: string;
  options: string[];
  correctIndex: number;
  answerText: string;
  explanation: string;
}

const FREE_QUIZ_BANK: FreeQuizSeed[] = [
  {
    question: '"Gülümse" ve "Firuze" gibi unutulmaz eserleriyle Türk pop müziğinin Minik Serçesi olarak anılan sanatçımız kimdir?',
    options: ['A) Ajda Pekkan', 'B) Sezen Aksu', 'C) Sertab Erener', 'D) Nilüfer'],
    correctIndex: 1,
    answerText: 'Sezen Aksu',
    explanation: 'Sezen Aksu, 1991 tarihli Gülümse albümüyle Türk pop müzik tarihine damga vurmuştur.',
  },
  {
    question: 'Klasik 101 veya düz okey oyununda bir destede toplam kaç adet taş bulunur?',
    options: ['A) 96 taş', 'B) 104 taş', 'C) 106 taş', 'D) 112 taş'],
    correctIndex: 2,
    answerText: '106 taş',
    explanation: 'Okey oyununda 4 renkten 1-13 arası ikişer set (104) ve 2 sahte okey ile toplam 106 taş vardır.',
  },
  {
    question: '"Gülpembe" ve "Dönence" şarkılarının efsanevi Anadolu Rock sanatçısı kimdir?',
    options: ['A) Cem Karaca', 'B) Erkin Koray', 'C) Barış Manço', 'D) Haluk Levent'],
    correctIndex: 2,
    answerText: 'Barış Manço',
    explanation: 'Barış Manço ve Kurtalan Ekspres, Gülpembe ile nesiller boyu dinlenen bir klasik bırakmıştır.',
  },
  {
    question: 'Hababam Sınıfı serisinde "İnek Şaban" karakterine hayat veren usta oyuncumuz kimdir?',
    options: ['A) Şener Şen', 'B) Kemal Sunal', 'C) Halit Akçatepe', 'D) Tarık Akan'],
    correctIndex: 1,
    answerText: 'Kemal Sunal',
    explanation: 'Kemal Sunal, İnek Şaban karakteriyle Türk sinemasının en sevilen isimlerinden biri olmuştur.',
  },
  {
    question: 'Bozkırın Tezenesi lakabıyla tanınan ve "Gönül Dağı" türküsünün ustası olan halk ozanımız kimdir?',
    options: ['A) Aşık Veysel', 'B) Neşet Ertaş', 'C) Mahzuni Şerif', 'D) Musa Eroğlu'],
    correctIndex: 1,
    answerText: 'Neşet Ertaş',
    explanation: 'Kırşehirli büyük usta Neşet Ertaş, Bozkırın Tezenesi olarak gönüllerde taht kurmuştur.',
  },
  {
    question: '"Everyway That I Can" şarkısıyla 2003 yılında Türkiye’ye ilk Eurovision birinciliğini getiren sanatçı kimdir?',
    options: ['A) Hadise', 'B) Şebnem Paker', 'C) Sertab Erener', 'D) Kenan Doğulu'],
    correctIndex: 2,
    answerText: 'Sertab Erener',
    explanation: 'Sertab Erener 2003 Riga Eurovision Şarkı Yarışmasında 167 puanla birinci olmuştur.',
  },
  {
    question: 'Türk müziğinde "Baba" lakabıyla anılan ve "Hangimiz Sevmedik" şarkısıyla bilinen efsane isim kimdir?',
    options: ['A) Ferdi Tayfur', 'B) Orhan Gencebay', 'C) Müslüm Gürses', 'D) İbrahim Tatlıses'],
    correctIndex: 2,
    answerText: 'Müslüm Gürses',
    explanation: 'Müslüm Gürses, arabesk müziğin unutulmaz yorumcuları arasında Müslüm Baba olarak anılır.',
  },
];

export function pickFreeFallbackQuiz(category?: string): {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  answerText: string;
  explanation: string;
  broadcastScript: string;
  isSolved: boolean;
  engineSource: 'free-fallback';
} {
  const pick = FREE_QUIZ_BANK[Math.floor(Math.random() * FREE_QUIZ_BANK.length)];
  const catLabel = category?.trim() ? ` (${category.trim()})` : '';
  return {
    id: `${Date.now()}`,
    question: pick.question,
    options: pick.options,
    correctIndex: pick.correctIndex,
    answerText: pick.answerText,
    explanation: pick.explanation,
    broadcastScript: `Canlı lobi bilgi yarışması başlıyor${catLabel}! Sorumuz şu: ${pick.question} Şıklar: ${pick.options.join(', ')}. Cevabınızı hemen sohbete yazın!`,
    isSolved: false,
    engineSource: 'free-fallback',
  };
}

export type SupportedGemChatModel =
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash'
  | 'gemini-3.1-flash-lite'
  | 'gemini-4-neon'
  | 'gemini-4-carbon';

export interface GemMultiTurnChatInput {
  model?: SupportedGemChatModel;
  systemInstruction?: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  message: string;
  stationName?: string;
  currentTrackTitle?: string;
}

export interface GemMultiTurnChatResult {
  reply: string;
  model: SupportedGemChatModel | string;
  engineSource?: 'gemini' | 'groq';
  generatedAt: string;
}

const FREE_CHAT_FALLBACK_ORDER: SupportedGemChatModel[] = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
];

const ALLOWED_CHAT_MODELS: ReadonlySet<SupportedGemChatModel> = new Set([
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
]);

export async function runGemMultiTurnChat(
  input: GemMultiTurnChatInput
): Promise<GemMultiTurnChatResult> {
  const chosenModel: SupportedGemChatModel =
    input.model && ALLOWED_CHAT_MODELS.has(input.model) ? input.model : 'gemini-3.5-flash-lite';
  const cleanMessage = (input.message || '').trim();
  if (!cleanMessage) {
    throw new Error('Sohbet mesajı boş olamaz.');
  }

  const station = input.stationName?.trim() || 'İmaj FM';
  const defaultInstruction = [
    `Sen "${station}" radyosunun stüdyosunda görev yapan çok turlu yapay zeka asistanı ve yayın yönetmenisin.`,
    input.currentTrackTitle ? `Şu an yayında çalan parça: ${input.currentTrackTitle}.` : '',
    'Kullanıcıya Türkçe, akıcı, net ve yardımcı yanıtlar ver. İstenirse canlı yayında okunabilecek radyo anonsları, yarışma fikirleri, sohbet konuları veya program planları üret.',
  ]
    .filter(Boolean)
    .join(' ');

  const effectiveInstruction = (input.systemInstruction || '').trim() || defaultInstruction;

  const formattedHistory = (input.history || [])
    .filter((item) => item && (item.role === 'user' || item.role === 'model') && item.text?.trim())
    .slice(-24)
    .map((item) => ({
      role: item.role,
      parts: [{ text: item.text.trim() }],
    }));

  const isPaidExplicit = chosenModel === 'gemini-4-neon' || chosenModel === 'gemini-4-carbon';
  const baseChatOrder: SupportedGemChatModel[] = isPaidExplicit
    ? [chosenModel]
    : [chosenModel, ...FREE_CHAT_FALLBACK_ORDER.filter((m) => m !== chosenModel)];
  const nowChat = Date.now();
  const readyChatOrder = baseChatOrder.filter(
    (m) => (gemTextCooldownUntil.get(m) || 0) <= nowChat
  );
  const modelsToTry = readyChatOrder.length > 0 ? readyChatOrder : baseChatOrder;

  try {
    const geminiResult = await apiKeyPool.execute('v1beta', async (ai) => {
      let lastErr: unknown;
      for (const candidateModel of modelsToTry) {
        try {
          const config: Record<string, unknown> = {
            systemInstruction: effectiveInstruction,
          };
          if (!candidateModel.startsWith('gemini-2.5-')) {
            const thinkingLevel =
              candidateModel === 'gemini-3.1-flash-lite' ||
              candidateModel === 'gemini-3.5-flash-lite'
                ? ThinkingLevel.MINIMAL
                : candidateModel === 'gemini-4-neon'
                ? ThinkingLevel.HIGH
                : candidateModel === 'gemini-4-carbon'
                ? ThinkingLevel.MEDIUM
                : ThinkingLevel.LOW;
            config.thinkingConfig = { thinkingLevel };
          }

          const chat = ai.chats.create({
            model: candidateModel,
            config,
            history: formattedHistory,
          });
          const response = await raceWithTimeout(
            chat.sendMessage({ message: cleanMessage }),
            10_000,
            candidateModel
          );
          const text = (response.text ?? '').trim();
          if (!text) {
            throw new Error('Model boş yanıt döndürdü.');
          }
          return { text, modelUsed: candidateModel };
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('404') || msg.includes('NOT_FOUND')) {
            gemTextCooldownUntil.set(candidateModel, Date.now() + 60 * 60_000);
          } else if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('503')) {
            gemTextCooldownUntil.set(candidateModel, Date.now() + 10 * 60_000);
          } else if (msg.includes('TIMEOUT')) {
            gemTextCooldownUntil.set(candidateModel, Date.now() + 2 * 60_000);
          }
          const canTryNext =
            !isPaidExplicit &&
            (msg.includes('429') ||
              msg.includes('RESOURCE_EXHAUSTED') ||
              msg.includes('503') ||
              msg.includes('404') ||
              msg.includes('TIMEOUT'));
          if (!canTryNext) {
            throw err;
          }
        }
      }
      throw lastErr;
    });

    return {
      reply: geminiResult.text,
      model: geminiResult.modelUsed,
      engineSource: 'gemini',
      generatedAt: new Date().toISOString(),
    };
  } catch (gemErr) {
    const msg = gemErr instanceof Error ? gemErr.message : String(gemErr);
    const shouldFailoverGroq =
      !isPaidExplicit &&
      groqClient.hasReadyKey() &&
      (msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('ALL_POOL_KEYS_EXHAUSTED') ||
        msg.includes('NO_API_KEY_CONFIGURED') ||
        msg.includes('503') ||
        msg.includes('404') ||
        msg.includes('TIMEOUT') ||
        msg.toLowerCase().includes('boş yanıt') ||
        msg.toLowerCase().includes('quota'));

    if (shouldFailoverGroq) {
      const groqRes = await groqClient.generateTextCompletion({
        systemInstruction: effectiveInstruction,
        history: input.history,
        message: cleanMessage,
        timeoutMs: 12_000,
        maxTokens: 900,
      });
      return {
        reply: groqRes.reply,
        model: `groq:${groqRes.modelUsed}`,
        engineSource: 'groq',
        generatedAt: new Date().toISOString(),
      };
    }
    throw gemErr;
  }
}
