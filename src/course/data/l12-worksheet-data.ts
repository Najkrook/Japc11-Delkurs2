export interface WorksheetBlank {
  id: string;
  answer: string;
  /** Kana hint shown above the blank box (used on Blad 1) */
  kanaHint?: string;
  /** Word-bank label to dim/strike when this blank is revealed (used on Blad 2–3) */
  wordBankKey?: string;
  /** Short neutral Swedish explanation shown when revealed */
  explanationSv: string;
  /** Optional minimum width hint in ch units for balanced blank boxes */
  widthCh?: number;
}

export type WorksheetSegment = string | WorksheetBlank;

export interface WorksheetSentenceItem {
  id: string;
  /** Optional item number (e.g. '1', '10') */
  number?: string;
  /** Optional secondary line (e.g. dialogue reply) */
  lines: WorksheetSegment[][];
}

export interface VerbFormTableGroup {
  formLabel: string;
  rows: {
    pattern: string;
    example: string;
  }[];
}

export interface WorksheetWordBankSection {
  id: string;
  instructionSv: string;
  wordBank: string[];
  items: WorksheetSentenceItem[];
}

export const L12_SHEET1_ITEMS: WorksheetSentenceItem[] = [
  {
    id: 's1-1',
    lines: [
      [
        {
          id: 's1-1-mainichi',
          kanaHint: 'まいにち',
          answer: '毎日',
          explanationSv: '毎日 (まいにち) = varje dag.',
          widthCh: 4.5,
        },
        {
          id: 's1-1-kuji',
          kanaHint: 'くじ',
          answer: '九時',
          explanationSv: '九時 (くじ) = klockan nio.',
          widthCh: 4.5,
        },
        'に',
        {
          id: 's1-1-oki',
          kanaHint: 'おき',
          answer: '起き',
          explanationSv: '起きる (おきる, ru-verb) = vakna / stiga upp; ます-stammen är 起き.',
          widthCh: 4.5,
        },
        'ます。そして、',
        {
          id: 's1-1-ushi',
          kanaHint: 'うし',
          answer: '牛',
          explanationSv: '牛 (うし) = ko / nötkreatur.',
          widthCh: 3.5,
        },
        'を',
        {
          id: 's1-1-tsurete',
          kanaHint: 'つれて',
          answer: '連れて',
          explanationSv: '連れる (つれる, ru-verb) = ta med någon; て-form är 連れて.',
          widthCh: 5.5,
        },
        '、',
        {
          id: 's1-1-jinja',
          kanaHint: 'じんじゃ',
          answer: '神社',
          explanationSv: '神社 (じんじゃ) = shintohelgedom.',
          widthCh: 4.5,
        },
        'に',
        {
          id: 's1-1-iki',
          kanaHint: 'いき',
          answer: '行き',
          explanationSv: '行く (いく, u-verb) = gå / åka; ます-stammen är 行き.',
          widthCh: 4.5,
        },
        'ます。',
      ],
    ],
  },
  {
    id: 's1-2',
    lines: [
      [
        'ひこぼしはおりひめと',
        {
          id: 's1-2-wakarete',
          kanaHint: 'わかれて',
          answer: '別れて',
          explanationSv: '別れる (わかれる, ru-verb) = skiljas / göra slut; て-form är 別れて.',
          widthCh: 5.5,
        },
        '、メアリーとけっこんした。（うそです。）',
      ],
    ],
  },
  {
    id: 's1-3',
    lines: [
      [
        'アプリを',
        {
          id: 's1-3-tsukatte',
          kanaHint: 'つかって',
          answer: '使って',
          explanationSv: '使う (つかう, u-verb) = använda; て-form är 使って.',
          widthCh: 5.5,
        },
        '、かんじを',
        {
          id: 's1-3-benkyou',
          kanaHint: 'べんきょう',
          answer: '勉強',
          explanationSv: '勉強 (べんきょう) = studier; tillsammans med します betyder det studera.',
          widthCh: 4.5,
        },
        'します。',
      ],
    ],
  },
  {
    id: 's1-4',
    lines: [
      [
        {
          id: 's1-4-ten',
          kanaHint: 'てん',
          answer: '天',
          explanationSv: '天 (てん) = himmel.',
          widthCh: 3.5,
        },
        'に',
        {
          id: 's1-4-kamisama',
          kanaHint: 'かみさま',
          answer: '神様',
          explanationSv: '神様 (かみさま) = gud / gudom.',
          widthCh: 4.5,
        },
        'が',
        {
          id: 's1-4-sunde',
          kanaHint: 'すんで',
          answer: '住んで',
          explanationSv: '住む (すむ, u-verb) = bo; て-form är 住んで.',
          widthCh: 5.5,
        },
        'いました。',
      ],
    ],
  },
  {
    id: 's1-5',
    lines: [
      [
        {
          id: 's1-5-nihon',
          kanaHint: 'にほん',
          answer: '日本',
          explanationSv: '日本 (にほん) = Japan.',
          widthCh: 4.5,
        },
        'で',
        {
          id: 's1-5-hataraki',
          kanaHint: 'はたらき',
          answer: '働き',
          explanationSv: '働く (はたらく, u-verb) = arbeta; ます-stammen är 働き.',
          widthCh: 4.5,
        },
        'ました。',
        {
          id: 's1-5-kondo',
          kanaHint: 'こんど',
          answer: '今度',
          explanationSv: '今度 (こんど) = nästa gång / den här gången.',
          widthCh: 4.5,
        },
        'は',
        {
          id: 's1-5-chuugoku',
          kanaHint: 'ちゅうごく',
          answer: '中国',
          explanationSv: '中国 (ちゅうごく) = Kina.',
          widthCh: 4.5,
        },
        'ではたらきたいです。',
      ],
    ],
  },
  {
    id: 's1-6',
    lines: [
      [
        {
          id: 's1-6-ichinen',
          kanaHint: 'いちねん',
          answer: '一年',
          explanationSv: '一年 (いちねん) = ett år.',
          widthCh: 4.5,
        },
        'に',
        {
          id: 's1-6-ichido',
          kanaHint: 'いちど',
          answer: '一度',
          explanationSv: '一度 (いちど) = en gång.',
          widthCh: 4.5,
        },
        'だけ',
        {
          id: 's1-6-ie',
          kanaHint: 'いえ',
          answer: '家',
          explanationSv: '家 (いえ) = hus / hem.',
          widthCh: 3.5,
        },
        'に',
        {
          id: 's1-6-kaeri',
          kanaHint: 'かえり',
          answer: '帰り',
          explanationSv: '帰る (かえる, u-verb) = återvända hem; ます-stammen är 帰り.',
          widthCh: 4.5,
        },
        'ます。',
      ],
    ],
  },
  {
    id: 's1-7',
    lines: [
      [
        {
          id: 's1-7-akaikami',
          kanaHint: 'あかいかみ',
          answer: '赤い紙',
          explanationSv: '赤い (あかい) = röd (med okurigana い) + 紙 (かみ) = papper.',
          widthCh: 6.5,
        },
        'と',
        {
          id: 's1-7-aoihon',
          kanaHint: 'あおいほん',
          answer: '青い本',
          explanationSv: '青い (あおい) = blå (med okurigana い) + 本 (ほん) = bok.',
          widthCh: 6.5,
        },
        'を',
        {
          id: 's1-7-kai',
          kanaHint: 'かい',
          answer: '買い',
          explanationSv: '買う (かう, u-verb) = köpa; ます-stammen är 買い.',
          widthCh: 4.5,
        },
        'ました。',
      ],
    ],
  },
  {
    id: 's1-8',
    lines: [
      [
        {
          id: 's1-8-iroiro',
          kanaHint: 'いろいろ',
          answer: '色々',
          explanationSv:
            '色々 (いろいろ) = olika / allehanda. Upprepningstecknet 々 ersätter andra 色.',
          widthCh: 5,
        },
        '　　',
        {
          id: 's1-8-hitobito',
          kanaHint: 'ひとびと',
          answer: '人々',
          explanationSv: '人々 (ひとびと) = människor / folk. 々 upprepar föregående kanji (人).',
          widthCh: 5,
        },
        '　　',
        {
          id: 's1-8-mukashimukashi',
          kanaHint: 'むかしむかし',
          answer: '昔々',
          explanationSv: '昔々 (むかしむかし) = för länge sedan / det var en gång. 々 upprepar 昔.',
          widthCh: 5,
        },
      ],
    ],
  },
  {
    id: 's1-9',
    lines: [
      [
        'おそい ⇔ ',
        {
          id: 's1-9-hayai',
          answer: '早い',
          explanationSv: '早い (はやい) = tidig / snabb, motsatsen till おそい (sen / långsam).',
          widthCh: 5,
        },
        '　　',
        {
          id: 's1-9-betsuni',
          kanaHint: 'べつに',
          answer: '別に',
          explanationSv: '別に (べつに) + negation = inte särskilt / inget speciellt.',
          widthCh: 4.5,
        },
        '何もありません。',
      ],
    ],
  },
];

export const L12_SHEET2_PART1: WorksheetWordBankSection = {
  id: 's2-part1',
  instructionSv: '1, Välj ett ord som passar in i meningen och skriv in det. Använd ordet en gång.',
  wordBank: [
    '一度',
    'ねがい',
    'むすめ',
    'はたけ',
    'ある日',
    '今度',
    'むこう',
    '成績（せいせき）',
    '度',
  ],
  items: [
    {
      id: 's2-q1',
      number: '1',
      lines: [
        [
          'おりひめは 神さまの（',
          {
            id: 's2-a1',
            answer: 'むすめ',
            wordBankKey: 'むすめ',
            explanationSv: 'むすめ = dotter. "Orihime var gudens dotter."',
            widthCh: 6,
          },
          '）でした。',
        ],
      ],
    },
    {
      id: 's2-q2',
      number: '2',
      lines: [
        [
          'ひこぼしは 天の川の（',
          {
            id: 's2-a2',
            answer: 'むこう',
            wordBankKey: 'むこう',
            explanationSv:
              'むこう = andra sidan / bortom. "Hikoboshi bodde på andra sidan Vintergatan."',
            widthCh: 6,
          },
          '）に住んでいました。',
        ],
      ],
    },
    {
      id: 's2-q3',
      number: '3',
      lines: [
        [
          'あそこにトマトの（',
          {
            id: 's2-a3',
            answer: 'はたけ',
            wordBankKey: 'はたけ',
            explanationSv: 'はたけ = åker / odlingsfält. "Där borta finns det en tomatodling."',
            widthCh: 6,
          },
          '）があります。',
        ],
      ],
    },
    {
      id: 's2-q4',
      number: '4',
      lines: [
        [
          '今日は 20（',
          {
            id: 's2-a4',
            answer: '度',
            wordBankKey: '度',
            explanationSv:
              '度 (ど) = grader (temperatur). "I dag är det 20 grader. Det är lite varmt."',
            widthCh: 4,
          },
          '）です。ちょっとあついです。',
        ],
      ],
    },
    {
      id: 's2-q5',
      number: '5',
      lines: [
        [
          '神様はおりひめとひこぼしに「一年に（',
          {
            id: 's2-a5',
            answer: '一度',
            wordBankKey: '一度',
            explanationSv: '一度 (いちど) = en gång. "Ni får bara träffas en gång om året."',
            widthCh: 5,
          },
          '）だけ、会ってもいい」と言いました。',
        ],
      ],
    },
    {
      id: 's2-q6',
      number: '6',
      lines: [
        [
          'テストは100%できました。（',
          {
            id: 's2-a6',
            answer: '成績',
            wordBankKey: '成績（せいせき）',
            explanationSv: '成績 (せいせき) = betyg / studieresultat. "Betyget blev VG."',
            widthCh: 5.5,
          },
          '）は VG でした。',
        ],
      ],
    },
    {
      id: 's2-q7',
      number: '7',
      lines: [
        [
          '日本人は たなばたの日に たんざくに（',
          {
            id: 's2-a7',
            answer: 'ねがい',
            wordBankKey: 'ねがい',
            explanationSv:
              'ねがい = önskan. På Tanabata skriver man önskningar på pappersremsor (たんざく).',
            widthCh: 6,
          },
          '）を書きます。私は「ドラえもんに会いたい。」と書きました。',
        ],
      ],
    },
    {
      id: 's2-q8',
      number: '8',
      lines: [
        [
          '昔々 おじいさんが山の中に住んでいました。（',
          {
            id: 's2-a8',
            answer: 'ある日',
            wordBankKey: 'ある日',
            explanationSv:
              'ある日 (あるひ) = en dag. "En dag gick farfar och farmor in till stan."',
            widthCh: 6,
          },
          '）、おじいさんはおばあさんと町に行きました。',
        ],
      ],
    },
    {
      id: 's2-q9',
      number: '9',
      lines: [
        [
          '私も映画が好きです。（',
          {
            id: 's2-a9',
            answer: '今度',
            wordBankKey: '今度',
            explanationSv:
              '今度 (こんど) = nästa gång / någon gång framöver. "Ska vi gå på bio tillsammans någon gång?"',
            widthCh: 5,
          },
          '）いっしょに映画を見に行きませんか。',
        ],
      ],
    },
  ],
};

export const L12_SHEET2_PART2: WorksheetWordBankSection = {
  id: 's2-part2',
  instructionSv:
    '2, Välj rätt alternativ, böj vid behov och skriv in inom parentesen. Använd ordet en gång.',
  wordBank: ['おこる(u)', 'かなう', '起きる(ru)', '別れる(ru)'],
  items: [
    {
      id: 's2-q10',
      number: '10',
      lines: [
        [
          'おりひめと ひこぼしは（',
          {
            id: 's2-a10',
            answer: '別れ',
            wordBankKey: '別れる(ru)',
            explanationSv:
              '別れる (ru-verb) = skiljas. Före なければいけませんでした tar ru-verb bort る → 別れ.',
            widthCh: 5.5,
          },
          '）なければいけませんでした。',
        ],
      ],
    },
    {
      id: 's2-q11',
      number: '11',
      lines: [
        [
          '神さまは（',
          {
            id: 's2-a11',
            answer: 'おこって',
            wordBankKey: 'おこる(u)',
            explanationSv:
              'おこる (u-verb) = bli arg. て-form binder ihop satserna: u-verb på る ändras till って → おこって.',
            widthCh: 7,
          },
          '）、おりひめに「バカ！！」と言いました。',
        ],
      ],
    },
    {
      id: 's2-q12',
      number: '12',
      lines: [
        [
          'ひこぼしは毎日早く（',
          {
            id: 's2-a12',
            answer: '起きて',
            wordBankKey: '起きる(ru)',
            explanationSv:
              '起きる (ru-verb) = vakna / stiga upp. Ru-verb bildar て-form genom att byta る mot て → 起きて.',
            widthCh: 6,
          },
          '）、働きました。',
        ],
      ],
    },
    {
      id: 's2-q13',
      number: '13',
      lines: [
        [
          '私たちは 「たなばたの日のねがいは（',
          {
            id: 's2-a13',
            answer: 'かなう',
            wordBankKey: 'かなう',
            explanationSv:
              'かなう = slå in / gå i uppfyllelse. Före と思っています används kortform i nutid (grundform) → かなう.',
            widthCh: 6,
          },
          '）」と思っています。',
        ],
      ],
    },
  ],
};

export const L12_SHEET2_PART3_TO_5: {
  id: string;
  headingSv: string;
  items: WorksheetSentenceItem[];
}[] = [
  {
    id: 's2-part3',
    headingSv: '3、Skriv motsatsen.',
    items: [
      {
        id: 's2-p3-1',
        lines: [
          [
            'ねる ⇔（',
            {
              id: 's2-p3-a1',
              answer: '起きる',
              explanationSv: 'ねる (sova / lägga sig) ⇔ 起きる (おきる, vakna / stiga upp).',
              widthCh: 6,
            },
            '）',
          ],
        ],
      },
      {
        id: 's2-p3-2',
        lines: [
          [
            'おそく帰る ⇔（',
            {
              id: 's2-p3-a2',
              answer: '早く',
              explanationSv:
                'おそく (sent) ⇔ 早く (はやく, tidigt). い-adjektivet 早い bildar adverb med く.',
              widthCh: 5.5,
            },
            '）帰る',
          ],
        ],
      },
    ],
  },
  {
    id: 's2-part4',
    headingSv: '4、Nämn två färger. Använd Kanji.',
    items: [
      {
        id: 's2-p4-1',
        lines: [
          [
            {
              id: 's2-p4-a1',
              answer: '赤・青',
              explanationSv:
                'L12-kanji för färger: 赤 (あか, röd) och 青 (あお, blå). Andra godkända kanji är t.ex. 白 (vit) och 黒 (svart).',
              widthCh: 7,
            },
          ],
        ],
      },
    ],
  },
  {
    id: 's2-part5',
    headingSv: '5、Nämn ett djur. Använd Kanji.',
    items: [
      {
        id: 's2-p5-1',
        lines: [
          [
            {
              id: 's2-p5-a1',
              answer: '牛',
              explanationSv:
                'L12-kanji för djur: 牛 (うし, ko). Andra godkända kanji är t.ex. 犬 (hund), 猫 (katt), 鳥 (fågel), 馬 (häst) och 魚 (fisk).',
              widthCh: 5,
            },
          ],
        ],
      },
    ],
  },
];

export const L12_SHEET3_TABLE: VerbFormTableGroup[] = [
  {
    formLabel: 'Verb stem',
    rows: [
      { pattern: '-ます / ましょう / ません / ませんか…', example: '食べます / 食べましょう…' },
      { pattern: '-たい', example: '働きたいです' },
      { pattern: '-に行く / 来る', example: '買いに行きます' },
    ],
  },
  {
    formLabel: 'short nonpast',
    rows: [
      { pattern: '-。 -？', example: '行く。何する？' },
      { pattern: '-でしょう', example: 'なるでしょう' },
      { pattern: '-のが好きです', example: '歌うのがすきです' },
      { pattern: '-つもりです', example: '勉強するつもりです' },
    ],
  },
  {
    formLabel: 'Te-form',
    rows: [
      { pattern: '-ください　　-！', example: '来てください　来て！' },
      { pattern: '-います', example: '住んでいます' },
      { pattern: '-もいいです', example: '使ってもいいです' },
      { pattern: '-はいけません', example: '使ってはいけません' },
      { pattern: '-、', example: 'ごはんを食べて、ねました' },
    ],
  },
  {
    formLabel: 'short past (Ta-form)',
    rows: [
      { pattern: '-り、-りします', example: '映画を見たり、本を読んだりします' },
      { pattern: '-ことがあります', example: '旅行したことがあります' },
      { pattern: '-ほうがいいです', example: '学校を休んだほうがいいです' },
      { pattern: '-。 -？', example: '新聞を読んだ。電話した？' },
    ],
  },
];

export const L12_SHEET3_EXERCISES: WorksheetSentenceItem[] = [
  {
    id: 's3-q1',
    lines: [
      [
        '私は大学で日本語を（',
        {
          id: 's3-a1a',
          answer: '勉強して',
          explanationSv: 'Te-form + います (pågående studie/tillstånd): 勉強する → 勉強して.',
          widthCh: 7,
        },
        '）いますが、まだ日本に（',
        {
          id: 's3-a1b',
          answer: '行った',
          explanationSv:
            'Ta-form + ことがありません (erfarenhet): 行く har oregelbunden た-form → 行った.',
          widthCh: 6,
        },
        '）ことがありません。',
      ],
    ],
  },
  {
    id: 's3-q2',
    lines: [
      [
        '私はコーヒーを（',
        {
          id: 's3-a2',
          answer: '飲む',
          explanationSv: 'Short nonpast + のが好きです: grundformen 飲む (dricka).',
          widthCh: 5.5,
        },
        '）のが好きです。',
      ],
    ],
  },
  {
    id: 's3-q3',
    lines: [
      [
        '休みの日は音楽を（',
        {
          id: 's3-a3a',
          answer: '聞いた',
          explanationSv: 'Ta-form + り〜りします: 聞く → 聞いた (り står utanför parentesen).',
          widthCh: 6,
        },
        '）り、おもしろい本を（',
        {
          id: 's3-a3b',
          answer: '読んだ',
          explanationSv: 'Ta-form + り〜りします: 読む → 読んだ (り står utanför parentesen).',
          widthCh: 6,
        },
        '）りします。ときどきスーパーへ食べものを（',
        {
          id: 's3-a3c',
          answer: '買い',
          explanationSv: 'Verb stem + に行きます (syfte med förflyttning): 買う → 買い.',
          widthCh: 5,
        },
        '）に行きます。',
      ],
    ],
  },
  {
    id: 's3-q4',
    lines: [
      [
        '神さまは「れいぞうこの中のケーキを（',
        {
          id: 's3-a4',
          answer: '食べては',
          explanationSv: 'Te-form + はいけない (förbud): 食べる → 食べて + は.',
          widthCh: 7,
        },
        '）いけない！」と言いました。',
      ],
    ],
  },
  {
    id: 's3-q5',
    lines: [
      [
        '今日は日本のマンガを（',
        {
          id: 's3-a5a',
          answer: '読む',
          explanationSv:
            'Short nonpast + つもりです (avsikt): 読む (läsa). Även t.ex. 買う (köpa) passar.',
          widthCh: 5.5,
        },
        '）つもりです。それから、友だちにメールを（',
        {
          id: 's3-a5b',
          answer: '書き',
          explanationSv:
            'Verb stem + たいです (vilja): 書く → 書き (skriva). Även t.ex. 送り (skicka) passar.',
          widthCh: 5.5,
        },
        '）たいです。',
      ],
    ],
  },
  {
    id: 's3-q6',
    lines: [
      [
        'たけし：先生、パーティーに友だちを連れて（',
        {
          id: 's3-a6',
          answer: '来ても',
          explanationSv:
            'Te-form + もいいですか (tillåtelse): 来る → 来て + も. Även 行っても fungerar beroende på perspektiv.',
          widthCh: 6.5,
        },
        '）いいですか？',
      ],
      ['先生：もちろん！'],
    ],
  },
];

export function collectBlankIds(items: WorksheetSentenceItem[]): string[] {
  const ids: string[] = [];
  for (const item of items) {
    for (const line of item.lines) {
      for (const seg of line) {
        if (typeof seg !== 'string') {
          ids.push(seg.id);
        }
      }
    }
  }
  return ids;
}

export const SHEET1_BLANK_IDS = collectBlankIds(L12_SHEET1_ITEMS);

export const SHEET2_BLANK_IDS = [
  ...collectBlankIds(L12_SHEET2_PART1.items),
  ...collectBlankIds(L12_SHEET2_PART2.items),
  ...L12_SHEET2_PART3_TO_5.flatMap((section) => collectBlankIds(section.items)),
];

export const SHEET3_BLANK_IDS = collectBlankIds(L12_SHEET3_EXERCISES);

export const ALL_L12_BLANK_IDS = [...SHEET1_BLANK_IDS, ...SHEET2_BLANK_IDS, ...SHEET3_BLANK_IDS];
