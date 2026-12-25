import type { GateType } from '../types/game';

type SpriteCategory = 'monster' | 'pet' | 'skill' | 'dungeon';

interface BitArtSpriteProps {
  category: SpriteCategory;
  id: string;
  size?: number;
  className?: string;
  label?: string;
}

type Palette = Record<string, string>;

interface SpriteDef {
  palette: Palette;
  rows: string[]; // 12x12 pixel art matrix ('.' = transparent)
}

const DEFAULT_PALETTE: Palette = {
  b: '#0A0F13', // obsidian dark
  s: '#3E4850', // slate
  w: '#DEE3E9', // off-white
  c: '#0EA5E9', // system cyan
  l: '#89CEFF', // light cyan
  r: '#EF4444', // crimson
  d: '#991B1B', // dark red
  g: '#F59E0B', // gold
  y: '#FCD34D', // bright gold
  p: '#8B5CF6', // shadow violet
  v: '#C4B5FD', // light violet
  e: '#4ADE80', // emerald
  m: '#15803D', // dark green
  i: '#BAE6FD', // ice
  o: '#FB923C', // orange
};

const MONSTER_SPRITES: Record<string, SpriteDef> = {
  'goblin-scout': {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '....eeee....',
      '..eeemmeee..',
      '...eeyyee...',
      '...eeeeee...',
      '....mmmm....',
      '...smmmms.w.',
      '..smmmmmmsw.',
      '...smmmms.s.',
      '...m....m...',
      '..mm....mm..',
      '............',
    ],
  },
  'steel-fanged-raikan': {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '..s......s..',
      '.sss.ss.sss.',
      '.ssssssssss.',
      '.ssccssccss.',
      '.ssssssssss.',
      '.sw.wwww.ws.',
      '..ssw..wss..',
      '..sbbbbbb..s',
      '.ssbbbbbbss.',
      '.s..s..s..s.',
      '............',
    ],
  },
  'hobgoblin-captain': {
    palette: DEFAULT_PALETTE,
    rows: [
      '....gggg....',
      '...emmmme...',
      '.eeemmmmeee.',
      '..eemrrmee..',
      '...mmmmmm...',
      '..ssmmmmss..',
      '.sssmmmmsss.',
      '.ss.mmmm.ss.',
      '.s..m..m..s.',
      '...mm..mm...',
      '..bbb..bbb..',
      '............',
    ],
  },
  'swamp-lizardman': {
    palette: DEFAULT_PALETTE,
    rows: [
      '...mmemmm...',
      '..mmmeemmm..',
      '..mye..eym..',
      '..mmmmmmmm..',
      '.e.mmwwmm.e.',
      '..smmmmmms..',
      '..smemmems..',
      '...smmmms...',
      '..em....me..',
      '..mm....mm..',
      '.eee....eee.',
      '............',
    ],
  },
  kasaka: {
    palette: DEFAULT_PALETTE,
    rows: [
      '....cccc....',
      '...ccllcc...',
      '..ccwccwcc..',
      '..ccr..rcc..',
      '...ccwwcc...',
      '....cllc....',
      '...cc..cc...',
      '..cc...lcc..',
      '.cc..cllcc..',
      '.ccccllcc...',
      '..cccccc....',
      '............',
    ],
  },
  buryura: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.s........s.',
      's.s.bbbb.s.s',
      's..bbppbb..s',
      '.sbbprrpbb..',
      '..bbpprpbb..',
      's.bbbbbbbb.s',
      '.s.b.bb.b.s.',
      's..b....b..s',
      '...s....s...',
      '..s......s..',
      '............',
      '............',
    ],
  },
  cerberus: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.r..dddd..r.',
      'drd.drrd.drd',
      'dyd.dyyd.dyd',
      'ddd.dddd.ddd',
      '.dddddddddd.',
      '.ddooyyoodd.',
      '..dddddddd..',
      '..d.dddd.d..',
      '.dd.d..d.dd.',
      '.dd......dd.',
      '............',
      '............',
    ],
  },
  igris: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.....rrrr...',
      '....rrrrrr..',
      '....ddddr...',
      '...dsllsd...',
      '...dddddd...',
      '..dddddddd..',
      '.ddssddssdd.',
      '.d.sdddds.w.',
      '...sdddds.w.',
      '...dd..dd.w.',
      '..sss..ss.g.',
      '............',
    ],
  },
  'ice-bear-alpha': {
    palette: DEFAULT_PALETTE,
    rows: [
      '..ii....ii..',
      '.iiiiiiiii..',
      '.iicciiccii.',
      '.iiiliiilii.',
      '.iiiiwwiiii.',
      'iiiiiwwiiiii',
      'iissiiiissii',
      'iii.iiii.iii',
      'iii.iiii.iii',
      '.ii..ii..ii.',
      '.ss......ss.',
      '............',
    ],
  },
  baruka: {
    palette: DEFAULT_PALETTE,
    rows: [
      '....llll....',
      '...liiiil...',
      '..l.iwwi.l..',
      '...li..il...',
      '...iissii...',
      '..c.ssss.c..',
      '.cc.sccs.cc.',
      '.c..ssss..c.',
      '....s..s....',
      '...ss..ss...',
      '...ll..ll...',
      '............',
    ],
  },
  kargalgan: {
    palette: DEFAULT_PALETTE,
    rows: [
      '..g..oo..g..',
      '.g.goggog.g.',
      '..g.drrd.g..',
      '...dyyydy...',
      '...dddddd...',
      '..gddddddg..',
      '.ggdorrdo..g',
      '...dddddd..g',
      '...d.dd.d..g',
      '..dd....dd..',
      '............',
      '............',
    ],
  },
  vulcan: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.g..r..r..g.',
      'gg.rrddrr.gg',
      '..rryrryrr..',
      '...rrddrr...',
      '..drrrrrrd..',
      '.ddrrggrrdd.',
      '.dd.rrrr.dd.',
      '....r..r..o.',
      '...rr..rr.o.',
      '..ddd..dd.o.',
      '............',
      '............',
    ],
  },
  metus: {
    palette: DEFAULT_PALETTE,
    rows: [
      '...ppvvpp...',
      '..pbbbbbbp..',
      '..pbv..vbp..',
      '..pbbwwbbp..',
      '...pppppp...',
      '..ppbbbbpp..',
      '.ppbppppbpp.',
      '.pp.pbbp.pp.',
      '..p.p..p.p..',
      '...p.vv.p...',
      '..p..vv..p..',
      '............',
    ],
  },
  baran: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.l..wwww..l.',
      'll.wiwwiw.ll',
      '..wciwwicw..',
      '...wwwwww...',
      '..lbbbbbb..l',
      '.llbwccwb.ll',
      '.l.bbbbbb.l.',
      '...bb..bb...',
      '..ll....ll..',
      '..ww....ww..',
      '............',
      '............',
    ],
  },
  jima: {
    palette: DEFAULT_PALETTE,
    rows: [
      '....c..c..g.',
      '...cccccc.g.',
      '..ccyccyccg.',
      '..cccccccc..',
      '...ccllcc.g.',
      '..cccllccc..',
      '..cc....cc..',
      '.ccc...ccc..',
      '.cc..cclcc..',
      '..ccccllc...',
      '...ccccc....',
      '............',
    ],
  },
  'ant-king': {
    palette: DEFAULT_PALETTE,
    rows: [
      '.p..bbbb..p.',
      'pp.bppppb.pp',
      '..bplbblpb..',
      '..bbbbbbbb..',
      '.pbbpccpbpp.',
      'pp.bbbbbb.pp',
      'p..b.bb.b..p',
      '...b.bb.b...',
      '..pp.bb.pp..',
      '..b..bb..b..',
      '............',
      '............',
    ],
  },
  'statue-of-god': {
    palette: DEFAULT_PALETTE,
    rows: [
      '...gggggg...',
      '..gssssssg..',
      '..sllsslls..',
      '..ssw..wss..',
      '..ssswwsss..',
      '..ssgwwgss..',
      '.ss.ssss.ss.',
      '.ss.sggs.ss.',
      '....ssss....',
      '...ss..ss...',
      '..ggg..ggg..',
      '............',
    ],
  },
};

const PET_SPRITES: Record<string, SpriteDef> = {
  tank: {
    palette: DEFAULT_PALETTE,
    rows: [
      '..b......b..',
      '.bbbbbbbbbb.',
      '.bbppbbppbb.',
      '.bblybblybb.',
      '.bbbbwwbbbb.',
      'bbbbsccsbbbb',
      'bb.bbbbbb.bb',
      'bb.bbbbbb.bb',
      '.bb.b..b.bb.',
      '.bb......bb.',
      '............',
      '............',
    ],
  },
  iron: {
    palette: DEFAULT_PALETTE,
    rows: [
      '....bbbb....',
      '...bppppb...',
      '...bcllcb...',
      '..bbbbbbbb..',
      '.bsbbbbbbss.',
      '.bsbppppbss.',
      '.bsbbbbbbss.',
      '.bs.b..b.ss.',
      '..b.b..b..s.',
      '...bb..bb...',
      '............',
      '............',
    ],
  },
  kaisel: {
    palette: DEFAULT_PALETTE,
    rows: [
      'p..........p',
      'pp..bbbb..pp',
      'ppp.bccb.ppp',
      '.ppbbbbbbpp.',
      '..bbbbbbbb..',
      '..bpbbbbpb..',
      '...b.bb.b...',
      '...b....b...',
      '....p..p....',
      '.....pp.....',
      '............',
      '............',
    ],
  },
  jima: MONSTER_SPRITES['jima'],
  tusk: {
    palette: DEFAULT_PALETTE,
    rows: [
      '..g..pp..g..',
      '.g.gbppbg.g.',
      '..g.bllb.g..',
      '...bggggb...',
      '..bbbbbbbb..',
      '.gbbpvvpbbg.',
      '.g.bbbbbb.g.',
      '...b.bb.b...',
      '..bb....bb..',
      '..pp....pp..',
      '............',
      '............',
    ],
  },
  igris: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.....pppp...',
      '....pppppp..',
      '....bbbbp...',
      '...bcllcb...',
      '...bbbbbb...',
      '..bbbbbbbb..',
      '.bbpbbbbpbb.',
      '.b.pbbbbp.l.',
      '...pbbbbp.l.',
      '...bb..bb.l.',
      '..bbb..bb.c.',
      '............',
    ],
  },
  beru: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.c...bb...c.',
      'cc..bppb..cc',
      '...bcllcb...',
      '...bbbbbb...',
      '..bbpccppb..',
      '.pbbbbbbbbp.',
      '.p.b.bb.b.p.',
      '...b.bb.b...',
      '..pp.bb.pp..',
      '..b..bb..b..',
      '............',
      '............',
    ],
  },
  bellion: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.g..pppp..g.',
      'gp.pbbbbp.pg',
      '..pbvllvbp..',
      '...bbbbbb...',
      '.ppbgccgbpp.',
      'ppb.bbbb.bpp',
      'p..b.bb.b..l',
      '...b.bb.b.l.',
      '..pb.bb.bp..',
      '..bb....b...',
      '............',
      '............',
    ],
  },
};

const SKILL_SPRITES: Record<string, SpriteDef> = {
  sprint: {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '....ccc.....',
      '.....cllc...',
      '..ccccccllc.',
      '....cllllllc',
      '..ccccccllc.',
      '.....cllc...',
      '....ccc.....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  tenacity: {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '...eeeeee...',
      '..ewwwwwe...',
      '..eweeewe...',
      '..eweeewe...',
      '..eweeewe...',
      '...ewmwe....',
      '....ewe.....',
      '.....e......',
      '............',
      '............',
      '............',
    ],
  },
  stealth: {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '....pppp....',
      '..ppvvvvpp..',
      '.ppvbbbbvpp.',
      '.ppbcllcbpp.',
      '.ppvbbbbvpp.',
      '..ppvvvvpp..',
      '....pppp....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  'vital-strike': {
    palette: DEFAULT_PALETTE,
    rows: [
      '.........rr.',
      '........rwr.',
      '.......rwr..',
      '......rwr...',
      '.....rwr....',
      '..r.rwr.....',
      '...rrr......',
      '..grr.......',
      '.gg.r.......',
      '............',
      '............',
      '............',
    ],
  },
  'dagger-rush': {
    palette: DEFAULT_PALETTE,
    rows: [
      '..c......ll.',
      '...c....ll..',
      '....c..ll...',
      '..cc..ww..cc',
      '...c.ww..c..',
      '....ww..c...',
      '...ww.......',
      '..gg........',
      '.gg.........',
      '............',
      '............',
      '............',
    ],
  },
  bloodlust: {
    palette: DEFAULT_PALETTE,
    rows: [
      '............',
      '..r..rr..r..',
      '.rdrddddrdr.',
      '.ddrr..rrdd.',
      '..dyr..ryd..',
      '..dddrrddd..',
      '...dd..dd...',
      '....dddd....',
      '.....dd.....',
      '............',
      '............',
      '............',
    ],
  },
  quicksilver: {
    palette: DEFAULT_PALETTE,
    rows: [
      '......lll...',
      '....llwwl...',
      '..llwwwwll..',
      '.ccclllllcc.',
      '..llwwwwll..',
      '....llwwl...',
      '......lll...',
      '...cc.......',
      '.ccc........',
      '............',
      '............',
      '............',
    ],
  },
  mutilation: {
    palette: DEFAULT_PALETTE,
    rows: [
      '.r........l.',
      '..rr....ll..',
      '...rr..ll...',
      '....rwwl....',
      '....lwwr....',
      '...ll..rr...',
      '..ll....rr..',
      '.l........r.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  'rulers-authority': {
    palette: DEFAULT_PALETTE,
    rows: [
      '....cccc....',
      '..ccwwwwcc..',
      '.cwwccccwwc.',
      '.cw..ll..wc.',
      '.cw.lwwl.wc.',
      '.cw..ll..wc.',
      '.cwwccccwwc.',
      '..ccwwwwcc..',
      '....cccc....',
      '............',
      '............',
      '............',
    ],
  },
  'shadow-extraction': {
    palette: DEFAULT_PALETTE,
    rows: [
      '.....pp.....',
      '....pvvp....',
      '...pccccp...',
      '..ppcllcpp..',
      '.ppbcllcbpp.',
      '.ppbbbbbbpp.',
      '..ppbbbbpp..',
      '...pppppp...',
      '..p.pppp.p..',
      '............',
      '............',
      '............',
    ],
  },
  'monarchs-domain': {
    palette: DEFAULT_PALETTE,
    rows: [
      '....g..g....',
      '..g.gppg.g..',
      '...pvvvvp...',
      '..ppbbbbpp..',
      '.pbbcllcbpp.',
      '.pbbcllcbpp.',
      '..ppbbbbpp..',
      '...pppppp...',
      '..g..pp..g..',
      '............',
      '............',
      '............',
    ],
  },
  'dragons-fear': {
    palette: DEFAULT_PALETTE,
    rows: [
      '.g........g.',
      'gg.rroorr.gg',
      '.rryywwyyrr.',
      '.rryr..ryrr.',
      '.rryyyyyyrr.',
      '..rro..orr..',
      '...rrrrrr...',
      '....o..o....',
      '............',
      '............',
      '............',
      '............',
    ],
  },
};

function gateSpriteForType(gateType: string): SpriteDef {
  const map: Record<GateType, { outer: string; mid: string; core: string }> = {
    'Standard Gate': { outer: '#006591', mid: '#0EA5E9', core: '#BAE6FD' },
    'Instant Dungeon': { outer: '#4C1D95', mid: '#8B5CF6', core: '#DDD6FE' },
    'Red Gate': { outer: '#7F1D1D', mid: '#EF4444', core: '#FECACA' },
    'Double Dungeon': { outer: '#78350F', mid: '#F59E0B', core: '#FEF08A' },
  };
  const colors = map[gateType as GateType] ?? map['Standard Gate'];
  return {
    palette: {
      b: '#0A0F13',
      o: colors.outer,
      m: colors.mid,
      c: colors.core,
      s: '#3E4850',
    },
    rows: [
      '...oooooo...',
      '..oommmmoo..',
      '.oomccccmoo.',
      '.omcbbbbcm..',
      '.omcbmmbcmo.',
      '.omcbccbcmo.',
      '.omcbccbcmo.',
      '.omcbmmbcmo.',
      '.omcbbbbcm..',
      '.oomccccmoo.',
      '..ssmmmmss..',
      '.ssssssssss.',
    ],
  };
}

function getSprite(category: SpriteCategory, id: string): SpriteDef {
  if (category === 'dungeon') return gateSpriteForType(id);
  if (category === 'monster') return MONSTER_SPRITES[id] ?? MONSTER_SPRITES['goblin-scout'];
  if (category === 'pet') return PET_SPRITES[id] ?? PET_SPRITES['tank'];
  return SKILL_SPRITES[id] ?? SKILL_SPRITES['sprint'];
}

export function BitArtSprite({
  category,
  id,
  size = 48,
  className = '',
  label,
}: BitArtSpriteProps) {
  const sprite = getSprite(category, id);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      role="img"
      aria-label={label ?? id}
      className={`shrink-0 ${className}`}
    >
      <rect width="12" height="12" fill="#0A0F13" rx="0.5" />
      {sprite.rows.map((row, y) =>
        row.split('').map((ch, x) => {
          if (ch === '.') return null;
          const color = sprite.palette[ch];
          if (!color) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />;
        })
      )}
    </svg>
  );
}
