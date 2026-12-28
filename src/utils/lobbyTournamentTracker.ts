import { isTooSimilarReply } from './lobbyEntertainment';

export interface TournamentMatchEvent {
  id: string;
  kind: 'match_pairing' | 'match_result';
  tableTag?: string;
  players: string[];
  winner?: string;
  loser?: string;
  scoreSummary?: string;
  rawText: string;
  timestamp: string;
}

const IGNORED_WORDS_AS_PLAYER = new Set([
  'masa',
  'turnuva',
  'eşleşme',
  'eslesme',
  'kazanan',
  'skor',
  'puan',
  'oyun',
  'okey',
  'tebrikler',
  'bravo',
  'elendi',
  'kaybetti',
  'bitirdi',
  'bitti',
  'lobiskor',
  'sistem',
  'lobi',
]);

function cleanPlayerCandidate(raw: string): string | null {
  const cleaned = String(raw || '')
    .replace(/^[@\s\[("']+|[.,:;!?\])"'\s]+$/g, '')
    .trim();
  if (!cleaned || cleaned.length < 2 || cleaned.length > 26) return null;
  const letterCount = (cleaned.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || []).length;
  if (letterCount < 2) return null;
  const lower = cleaned.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '');
  if (IGNORED_WORDS_AS_PLAYER.has(lower)) return null;
  if (/^\d+[.)\-:]*$/.test(cleaned)) return null;
  return cleaned;
}

export function detectTournamentOrMatchEvent(
  sender: string,
  rawText: string,
  timestamp: string
): TournamentMatchEvent | null {
  const text = String(rawText || '').trim();
  if (!text || text.length < 6) return null;

  const full = `${sender && sender !== 'LobiSkor' && sender !== 'Lobi' ? `${sender} ` : ''}${text}`.trim();
  const tableMatch = full.match(/\b(masa\s*#?\d{1,3})\b/i);
  const tableTag = tableMatch ? tableMatch[1].replace(/\s+/g, ' ') : undefined;

  // 1. Score / Winner patterns:
  // "Kazanan: K3N4N", "K3N4N kazandı", "Tebrikler ZEYNA_ (101 - 220)", "Ali okeyle bitti", "Ahmet 120 - Mehmet 250"
  const winPairMatch = full.match(
    /([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24})\s+(?:kazand[ıi]|şampiyon|birinci|1\.\s*oldu|okey(?:le)?\s*bitt?i(?:rdi)?)(?:\s*[-–|,:]\s*.*?\b([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24})\s+(?:elendi|kaybetti|2\.|sonuncu))?/i
  );
  if (winPairMatch) {
    const winner = cleanPlayerCandidate(winPairMatch[1]);
    const loser = winPairMatch[2] ? cleanPlayerCandidate(winPairMatch[2]) : undefined;
    if (winner) {
      const scoreMatch = full.match(/(\d+\s*[-–:/]\s*\d+|\d+\s*puan)/i);
      return {
        id: `tourn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'match_result',
        tableTag,
        players: loser ? [winner, loser] : [winner],
        winner,
        loser: loser || undefined,
        scoreSummary: scoreMatch ? scoreMatch[1] : undefined,
        rawText: full,
        timestamp,
      };
    }
  }

  const explicitWinnerMatch = full.match(
    /(?:kazanan|şampiyon|galip)\s*[:\-–>]\s*([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24})(?:.*?(?:kaybeden|elenen|mağlup)\s*[:\-–>]\s*([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24}))?/i
  );
  if (explicitWinnerMatch) {
    const winner = cleanPlayerCandidate(explicitWinnerMatch[1]);
    const loser = explicitWinnerMatch[2]
      ? cleanPlayerCandidate(explicitWinnerMatch[2])
      : undefined;
    if (winner) {
      const scoreMatch = full.match(/(\d+\s*[-–:/]\s*\d+|\d+\s*puan)/i);
      return {
        id: `tourn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'match_result',
        tableTag,
        players: loser ? [winner, loser] : [winner],
        winner,
        loser: loser || undefined,
        scoreSummary: scoreMatch ? scoreMatch[1] : undefined,
        rawText: full,
        timestamp,
      };
    }
  }

  // Scoreboard two-player comparison: "Masa 2: Ali 45 - Mehmet 120" or "Ali (10) - Veli (2)"
  const bodyForTwoScore = full.replace(/\bmasa\s*#?\d{1,3}\s*[:\-–]?\s*/gi, ' ').trim();
  const twoScoreMatch = bodyForTwoScore.match(
    /\b([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,22})\s*\(?\s*(\d{1,4})\s*\)?\s*(?:[-–/]|vs\.?)\s*([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,22})\s*\(?\s*(\d{1,4})\s*\)?/i
  );
  if (twoScoreMatch && /(skor|turnuva|masa|maç|mac|el|tur|okey|bitti)/i.test(full)) {
    const p1 = cleanPlayerCandidate(twoScoreMatch[1]);
    const s1 = Number(twoScoreMatch[2]);
    const p2 = cleanPlayerCandidate(twoScoreMatch[3]);
    const s2 = Number(twoScoreMatch[4]);
    if (p1 && p2 && p1.toLowerCase() !== p2.toLowerCase() && s1 !== s2) {
      const isOkeyPenaltyScore = /(okey|101|ceza|el|bit)/i.test(full) && (s1 >= 40 || s2 >= 40);
      const winner = isOkeyPenaltyScore ? (s1 < s2 ? p1 : p2) : s1 > s2 ? p1 : p2;
      const loser = winner === p1 ? p2 : p1;
      return {
        id: `tourn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'match_result',
        tableTag,
        players: [p1, p2],
        winner,
        loser,
        scoreSummary: `${s1} - ${s2}`,
        rawText: full,
        timestamp,
      };
    }
  }

  // 2. Tournament / Match Pairing patterns: "Ahmet vs Mehmet", "Turnuva eşleşmesi: Ali - Veli"
  const pairingMatch = full.match(
    /(?:turnuva|eşleşme|eslesme|maç|mac|masa\s*\d+)?[:\s]*([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24})\s+(?:vs\.?|ile|karşı)\s+([A-Za-zÇĞİÖŞÜçğıöşü0-9_.\-]{2,24})/i
  );
  if (pairingMatch) {
    const p1 = cleanPlayerCandidate(pairingMatch[1]);
    const p2 = cleanPlayerCandidate(pairingMatch[2]);
    if (p1 && p2 && p1.toLowerCase() !== p2.toLowerCase()) {
      return {
        id: `tourn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'match_pairing',
        tableTag,
        players: [p1, p2],
        rawText: full,
        timestamp,
      };
    }
  }

  return null;
}

export interface TournamentOutcomeInput {
  winner: string;
  loser?: string;
  tableTag?: string;
  scoreSummary?: string;
  recentBotReplies?: string[];
  winnerPoints?: number;
  loserPoints?: number;
}

export interface TournamentOutcomeInteraction {
  event: TournamentMatchEvent;
  winnerCongratulation: string;
  loserWittyFarewell: string;
  combinedLobbyMessage: string;
  scoreboardDelta: Record<string, number>;
}

export function applyTournamentOutcomeToScoreboard(
  prevScoreboard: Record<string, number>,
  scoreboardDelta: Record<string, number>
): Record<string, number> {
  const next = { ...prevScoreboard };
  for (const [player, delta] of Object.entries(scoreboardDelta)) {
    const cleanName = player.replace(/^@+/, '').trim();
    if (!cleanName || !Number.isFinite(delta)) continue;
    next[cleanName] = Math.max(0, (next[cleanName] || 0) + delta);
  }
  return next;
}

export function buildTournamentOutcomeInteraction(
  input: TournamentOutcomeInput
): TournamentOutcomeInteraction {
  const w = input.winner.replace(/^@+/, '').trim() || 'Şampiyon';
  const l = input.loser ? input.loser.replace(/^@+/, '').trim() : undefined;
  const recentReplies = input.recentBotReplies || [];
  const scoreNote = input.scoreSummary ? ` (${input.scoreSummary})` : '';
  const tableNote = input.tableTag ? ` · ${input.tableTag}` : '';
  const winPts = typeof input.winnerPoints === 'number' ? input.winnerPoints : 5;
  const losePts = typeof input.loserPoints === 'number' ? input.loserPoints : 1;

  const winCandidates = [
    `🏆 Tebrikler @${w}!${scoreNote}${tableNote} Masayı resmen süpürdün (+${winPts}p)! 👏`,
    `🎉 Günün yıldızı @${w}!${scoreNote}${tableNote} Şahane bitirişle +${winPts} puanı kaptın! ✨`,
    `👑 Bileğinin hakkıyla kazandın @${w}!${scoreNote}${tableNote} Liderlik tablosu seni alkışlıyor (+${winPts}p)! 🔥`,
    `🔥 Harika oyundu @${w}!${scoreNote}${tableNote} Taşlar bugün tamamen senden yana (+${winPts}p)! 🎯`,
  ];
  const freshWins = winCandidates.filter((c) => !isTooSimilarReply(c, recentReplies));
  const winPool = freshWins.length > 0 ? freshWins : winCandidates;
  const winnerCongratulation = winPool[Math.floor(Math.random() * winPool.length)];

  let loserWittyFarewell = '';
  if (l) {
    const loseCandidates = [
      `@${l} bugün taşlar pek yüzüne gülmedi, daha şanslı gününde görüşürüz! ☕😉 (+${losePts}p teselli)`,
      `@${l} sahte okey bu el naz yaptı; daha şanslı gününde görüşürüz, rövanşta masa senden sorulur! 🎲 (+${losePts}p)`,
      `@${l} nazar boncuğu olsun diyelim — daha şanslı gününde görüşürüz, çaylar şimdiden hazır! 😄 (+${losePts}p)`,
      `@${l} el tam ısınırken oyun bitti, daha şanslı gününde görüşürüz! 🎯 (+${losePts}p)`,
    ];
    const freshLosses = loseCandidates.filter((c) => !isTooSimilarReply(c, recentReplies));
    const losePool = freshLosses.length > 0 ? freshLosses : loseCandidates;
    loserWittyFarewell = losePool[Math.floor(Math.random() * losePool.length)];
  }

  const combinedLobbyMessage = loserWittyFarewell
    ? `${winnerCongratulation}\n😄 ${loserWittyFarewell}`
    : winnerCongratulation;

  const scoreboardDelta: Record<string, number> = {
    [w]: winPts,
  };
  if (l && l.toLowerCase() !== w.toLowerCase()) {
    scoreboardDelta[l] = losePts;
  }

  const event: TournamentMatchEvent = {
    id: `tourn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'match_result',
    tableTag: input.tableTag,
    players: l ? [w, l] : [w],
    winner: w,
    loser: l,
    scoreSummary: input.scoreSummary,
    rawText: l
      ? `${input.tableTag ? `${input.tableTag}: ` : ''}${w} kazandı - ${l}${scoreNote}`
      : `${input.tableTag ? `${input.tableTag}: ` : ''}${w} kazandı${scoreNote}`,
    timestamp: new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
  };

  return {
    event,
    winnerCongratulation,
    loserWittyFarewell,
    combinedLobbyMessage,
    scoreboardDelta,
  };
}

export function buildTournamentReaction(
  event: TournamentMatchEvent,
  recentBotReplies: string[]
): string {
  if (event.kind === 'match_pairing') {
    const [p1, p2] = event.players;
    const tableStr = event.tableTag ? `${event.tableTag} masasında ` : '';
    const candidates = [
      `${tableStr}@${p1} ve @${p2} eşleşti! Taşlar dizilsin, bileğine ve şansına güvenen kazansın! ⚔️`,
      `Kritik eşleşme geldi: @${p1} 🆚 @${p2}! Bakalım ${event.tableTag || 'bu masada'} çift mi gidilecek yoksa gösterge şovu mu var? 🔥`,
      `@${p1} ile @${p2} karşı karşıya! Lobide nefesler tutuldu, iyi oynayan rövanş bırakmasın! 🎯`,
    ];
    const fresh = candidates.filter((c) => !isTooSimilarReply(c, recentBotReplies));
    const pool = fresh.length > 0 ? fresh : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const outcome = buildTournamentOutcomeInteraction({
    winner: event.winner || event.players[0] || 'Şampiyon',
    loser: event.loser,
    tableTag: event.tableTag,
    scoreSummary: event.scoreSummary,
    recentBotReplies,
  });
  return outcome.combinedLobbyMessage;
}
