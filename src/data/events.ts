import type { DayOfWeek } from '../types/game';

export type EventType = '主線劇情' | '重複性事件';

export interface DialogueLine {
  speaker: 'narrator' | 'player' | 'npc';
  name?: string;  // NPC 名字
  text: string;
}

export interface EventChoice {
  text: string;
  effect?: {
    ap?: number;    // 行動力變化
    mp?: number;
    fp?: number;
    money?: number;
    unlockLocation?: string;  // 解鎖地點
  };
  result: string;
  resultDialogues?: DialogueLine[];  // 選項後的對話
}

export interface GameEvent {
  id: string;
  name: string;
  type: EventType;
  locationId: string;  // 'auto-work' 表示工作時自動觸發
  description: string;
  dialogues?: DialogueLine[];  // 對話內容
  choices: EventChoice[];
  // 主線劇情專用
  requiresDay?: number;
  requiresPrevEvent?: string;
  // 重複性事件專用
  repeatChance?: number;
  excludeDays?: DayOfWeek[];
}

// 主線劇情
export const MAIN_STORY_EVENTS: GameEvent[] = [
  {
    id: 'story-1',
    name: '忙碌的早晨',
    type: '主線劇情',
    locationId: 'metro',
    requiresDay: 1,
    description: '捷運站裡人潮洶湧...',
    dialogues: [
      { speaker: 'narrator', text: '早晨的捷運站一如往常地擁擠。' },
      { speaker: 'narrator', text: '你隨著人潮緩緩前進，突然，一抹鮮豔的色彩吸引了你的目光——' },
      { speaker: 'narrator', text: '一個小女孩手裡抱著一本繪本，封面上畫著從未見過的奇妙生物。' },
      { speaker: 'narrator', text: '那些生物有著圓滾滾的身體，彷彿在對你微笑...' },
      { speaker: 'player', text: '（那是什麼？好特別的畫風...）' },
      { speaker: 'narrator', text: '小女孩似乎注意到了你的視線，抬起頭來。' },
    ],
    choices: [
      {
        text: '好奇地多看幾眼',
        effect: { mp: 5 },
        result: '繪本封面上的生物似乎真的在發著微光...',
        resultDialogues: [
          { speaker: 'narrator', text: '小女孩注意到你的目光，露出天真的微笑。' },
          { speaker: 'narrator', text: '她晃了晃手中的繪本。' },
          { speaker: 'npc', name: '小女孩', text: '這是小日獸喔！' },
          { speaker: 'npc', name: '小女孩', text: '牠們會帶來幸福的！' },
          { speaker: 'narrator', text: '你看著繪本封面，那些圓滾滾的生物彷彿正在對你微笑...' },
        ],
      },
      {
        text: '趕著上班，匆匆走過',
        result: '你低下頭加快腳步，但那些奇妙生物的模樣已經深深印在腦海裡。',
        resultDialogues: [
          { speaker: 'player', text: '（小日獸...嗎？）' },
          { speaker: 'narrator', text: '那個名字，莫名地留在你的心裡...' },
        ],
      },
    ],
  },
  {
    id: 'story-coffee-request',
    name: '主管的訊息',
    type: '主線劇情',
    locationId: 'metro',  // 在捷運站觸發
    requiresDay: 3,
    requiresPrevEvent: 'story-1',
    description: '手機突然響起...',
    dialogues: [
      { speaker: 'narrator', text: '叮——手機傳來訊息通知。' },
      { speaker: 'npc', name: '主管', text: '早安～今天下班順路的話，可以幫我帶杯咖啡嗎？' },
      { speaker: 'npc', name: '主管', text: '公司附近那間咖啡店的拿鐵很不錯喔～謝謝你！' },
      { speaker: 'player', text: '（咖啡店...好像沒去過呢）' },
      { speaker: 'narrator', text: '你打開地圖，找到了主管說的那間咖啡店的位置。' },
    ],
    choices: [
      {
        text: '記下咖啡店的位置',
        effect: { ap: 1, unlockLocation: 'cafe' },
        result: '你在手機上標記了咖啡店的位置。\n\n下班的時候去看看吧！',
        resultDialogues: [
          { speaker: 'narrator', text: '咖啡店已解鎖！你可以在通勤路線中選擇它了。' },
          { speaker: 'narrator', text: '⚡ 行動力 +1' },
        ],
      },
      {
        text: '算了，等下再說',
        effect: { ap: 1, unlockLocation: 'cafe' },
        result: '雖然有點懶得去，但既然主管都開口了...\n\n還是把位置記下來吧。',
        resultDialogues: [
          { speaker: 'narrator', text: '咖啡店已解鎖！' },
          { speaker: 'narrator', text: '⚡ 行動力 +1' },
        ],
      },
    ],
  },
  {
    id: 'story-2',
    name: '咖啡店的發現',
    type: '主線劇情',
    locationId: 'cafe',
    requiresDay: 3,
    requiresPrevEvent: 'story-coffee-request',  // 改為需要先完成主管訊息事件
    description: '咖啡店裡的意外發現...',
    dialogues: [
      { speaker: 'narrator', text: '推開咖啡店的門，熟悉的咖啡香撲鼻而來。' },
      { speaker: 'player', text: '（主管要的是拿鐵...）' },
      { speaker: 'narrator', text: '然而，你的目光卻被牆上的一幅畫吸引住了——' },
      { speaker: 'player', text: '（！這不是...那天在捷運站看到的...）' },
      { speaker: 'narrator', text: '畫中是一群圓滾滾的生物，正是繪本封面上的那些角色！' },
      { speaker: 'narrator', text: '店員注意到你盯著那幅畫看。' },
      { speaker: 'npc', name: '店員', text: '喜歡這幅畫嗎？這是我們的常客畫的喔。' },
    ],
    choices: [
      {
        text: '詢問店員關於那幅畫',
        effect: { mp: 10 },
        result: '「這是小白畫的，她是個插畫家。」店員笑著說。\n\n「這些可愛的生物叫做『小日獸』，是她繪本裡的角色。她說，只要用心觀察生活，就能看見牠們喔。」\n\n你若有所思地看著畫中的小日獸...',
      },
      {
        text: '專心點咖啡',
        effect: { money: -80 },
        result: '「一杯拿鐵，謝謝。」\n\n你點了咖啡，但視線還是忍不住飄向那幅畫。\n\n（小日獸...我好像聽那個小女孩說過這個名字...）',
      },
    ],
  },
  {
    id: 'story-3',
    name: '遇見小白',
    type: '主線劇情',
    locationId: 'park',
    requiresDay: 5,
    requiresPrevEvent: 'story-2',
    description: '公園裡的邂逅...',
    dialogues: [
      { speaker: 'narrator', text: '午後的陽光灑落在公園的長椅上。' },
      { speaker: 'narrator', text: '一個留著短髮的女生正專注地在速寫本上畫著什麼。' },
      { speaker: 'narrator', text: '她的旁邊放著一本繪本——封面是你再熟悉不過的那些生物。' },
      { speaker: 'player', text: '（是那本繪本！難道她就是...）' },
      { speaker: 'narrator', text: '女生似乎感受到視線，抬起頭來。' },
      { speaker: 'narrator', text: '她有著溫和的眼神，嘴角掛著淡淡的微笑。' },
      { speaker: 'npc', name: '???', text: '你好呀，是在看這個嗎？' },
      { speaker: 'narrator', text: '她舉起手中的速寫本，上面是一隻正在打盹的小日獸。' },
    ],
    choices: [
      {
        text: '鼓起勇氣上前搭話',
        effect: { mp: 15 },
        result: '「你好！請問...這些是小日獸嗎？」\n\n女生的眼睛亮了起來。\n\n「你知道小日獸！我是小白，這些都是我創作的角色。」\n\n她合上速寫本，認真地看著你。\n\n「你願意聽我說說牠們的故事嗎？其實啊...只要用心感受生活中的美好，就能看見牠們喔。」',
      },
      {
        text: '默默在旁邊欣賞',
        effect: { mp: 5 },
        result: '你找了個不遠的位置坐下，靜靜看著她畫畫。\n\n她的筆觸輕柔而流暢，一隻小日獸在紙上逐漸成形。\n\n那圓滾滾的模樣，似乎真的在對你微笑...',
      },
    ],
  },
  {
    id: 'story-4',
    name: '成為室友',
    type: '主線劇情',
    locationId: 'street',
    requiresDay: 10,
    requiresPrevEvent: 'story-3',
    description: '小白的提議...',
    dialogues: [
      { speaker: 'narrator', text: '這幾天，你和小白漸漸熟絡起來。' },
      { speaker: 'narrator', text: '今天在街角的便利商店門口，你們又不期而遇。' },
      { speaker: 'npc', name: '小白', text: '啊，又遇到你了！最近常常碰到呢。' },
      { speaker: 'player', text: '是啊，真巧。妳今天也在畫畫嗎？' },
      { speaker: 'npc', name: '小白', text: '嗯...其實有件事想跟你說...' },
      { speaker: 'narrator', text: '小白低下頭，有些不好意思的樣子。' },
      { speaker: 'npc', name: '小白', text: '我現在租的公寓有點太大了，一個人住有點浪費...' },
      { speaker: 'npc', name: '小白', text: '如果你不介意的話...要不要考慮搬過來當室友？' },
      { speaker: 'player', text: '（室友...和小白一起住...）' },
      { speaker: 'npc', name: '小白', text: '房租可以分擔，而且...我可以教你怎麼看見小日獸喔！' },
      { speaker: 'narrator', text: '小白抬起頭，眼中帶著期待的光芒。' },
    ],
    choices: [
      {
        text: '答應成為室友',
        effect: { mp: 20, money: -2000 },
        result: '「好啊，我願意！」\n\n小白開心地跳了起來。\n\n「太好了！那我們這週末就來搬家吧！」\n\n從此，你開始了與小白同住的生活。每天都能看到她創作小日獸，聽她說這些小傢伙的故事...\n\n也許，你真的能開始看見牠們了。',
      },
      {
        text: '考慮一下',
        effect: { mp: 5 },
        result: '「這個嘛...讓我想一想好嗎？」\n\n「沒關係，你可以慢慢考慮。」小白微笑著說，「不管怎樣，我們還是朋友。」\n\n她揮了揮手，轉身離去。\n\n你看著她的背影，心中有些動搖...',
      },
    ],
  },
];

// 可重複事件
export const REPEATABLE_EVENTS: GameEvent[] = [
  {
    id: 'repeat-dog',
    name: '可愛的狗狗',
    type: '重複性事件',
    locationId: 'park',
    repeatChance: 0.4,
    description: '公園裡有一隻柴犬正在草地上打滾，看起來非常開心！',
    choices: [
      {
        text: '蹲下來摸摸牠',
        effect: { mp: 10, fp: -5 },
        result: '柴犬開心地搖著尾巴，舔了舔你的手。心情變好了！',
      },
      {
        text: '拍張照片',
        effect: { mp: 5 },
        result: '你拍下了狗狗可愛的模樣，這會是今天的小確幸。',
      },
      {
        text: '繼續趕路',
        result: '你匆匆走過，但狗狗的可愛模樣留在腦海裡。',
      },
    ],
  },
  {
    id: 'repeat-busker',
    name: '街頭藝人',
    type: '重複性事件',
    locationId: 'street',
    repeatChance: 0.35,
    description: '街角有個年輕人正在彈吉他唱歌，歌聲悠揚動聽。',
    choices: [
      {
        text: '停下來聽一首',
        effect: { mp: 8, fp: 3 },
        result: '美妙的音樂讓你忘記了疲憊，但也耽誤了一點時間。',
      },
      {
        text: '投些零錢',
        effect: { mp: 5, money: -20 },
        result: '街頭藝人對你點頭致謝，繼續唱著動聽的歌。',
      },
      {
        text: '邊走邊聽',
        effect: { mp: 3 },
        result: '歌聲漸漸遠去，但旋律還在心中迴盪。',
      },
    ],
  },
  {
    id: 'repeat-sale',
    name: '限時特賣',
    type: '重複性事件',
    locationId: 'convenience-store',
    repeatChance: 0.3,
    excludeDays: ['空日'],
    description: '便利商店正在做飯糰買一送一的活動！',
    choices: [
      {
        text: '買兩個帶著',
        effect: { money: -35, mp: 5 },
        result: '划算！中午就不用煩惱午餐了。',
      },
      {
        text: '算了，不需要',
        result: '你控制住了購物慾望，繼續前進。',
      },
    ],
  },
  {
    id: 'repeat-cat',
    name: '神秘的貓咪',
    type: '重複性事件',
    locationId: 'cafe',
    repeatChance: 0.25,
    description: '咖啡店門口蹲著一隻橘貓，牠用圓滾滾的眼睛看著你。',
    choices: [
      {
        text: '買個小點心餵牠',
        effect: { money: -30, mp: 10 },
        result: '橘貓吃完後蹭了蹭你的腳，喵了一聲。你感覺牠在說謝謝。',
      },
      {
        text: '蹲下來跟牠說話',
        effect: { mp: 5 },
        result: '「你好啊小傢伙。」橘貓歪著頭看你，似乎聽懂了。',
      },
      {
        text: '只是看看',
        result: '橘貓打了個哈欠，繼續曬太陽。',
      },
    ],
  },
  {
    id: 'repeat-crowd',
    name: '擁擠的車廂',
    type: '重複性事件',
    locationId: 'metro',
    repeatChance: 0.5,
    excludeDays: ['空日'],
    description: '捷運車廂裡擠滿了人，你被擠在人群中動彈不得...',
    choices: [
      {
        text: '戴上耳機聽音樂',
        effect: { fp: 5, mp: 3 },
        result: '音樂讓擁擠變得比較能忍受，但還是很累。',
      },
      {
        text: '閉眼休息一下',
        effect: { fp: 8 },
        result: '雖然站著，但閉眼休息還是讓你更累了。',
      },
      {
        text: '看看手機打發時間',
        effect: { fp: 3 },
        result: '滑手機讓時間過得快一些。',
      },
    ],
  },
];

// 取得所有事件
export const ALL_EVENTS = [...MAIN_STORY_EVENTS, ...REPEATABLE_EVENTS];

// 根據 ID 取得事件
export const getEventById = (id: string): GameEvent | undefined => {
  return ALL_EVENTS.find(e => e.id === id);
};

// 取得特定地點可能觸發的事件
export const getEventsForLocation = (locationId: string): GameEvent[] => {
  return ALL_EVENTS.filter(e => e.locationId === locationId);
};

// 檢查某地點是否有待觸發的主線劇情
export const getMainStoryForLocation = (
  locationId: string,
  day: number,
  completedEvents: string[]
): GameEvent | undefined => {
  return MAIN_STORY_EVENTS.find(event => {
    if (event.locationId !== locationId) return false;
    if (completedEvents.includes(event.id)) return false;
    if (event.requiresDay && day < event.requiresDay) return false;
    if (event.requiresPrevEvent && !completedEvents.includes(event.requiresPrevEvent)) return false;
    return true;
  });
};
