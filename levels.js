'use strict'
// Each row describes a thorn patch, the platform after it, and its food.
// [thorn position, width, platform height above ground, food type]
const levels = [
  {
    name:'SUNNY GROVE', sky:['#43c5ee','#abf6ee','#ffeaa7'],
    ability:'FOOD MAGNET', tip:'NEARBY FOOD FLIES TO YOU!',
    length:2880, bats:[405,675,900,1135,1365,1630,1945,2210]
  },
  {
    name:'AMBER RIDGE', sky:['#ee7289','#ffc875','#ffec93'],
    ability:'DOUBLE JUMP', tip:'JUMP AGAIN IN MIDAIR!',
    length:3232, bats:[350,585,810,1070,1220,1450,1660,1850,2100,2300,2590],
    route:[
      [248,48,54,1],[460,64,96,2],[680,48,0,0],[860,80,74,1],
      [1080,64,116,2],[1270,48,40,0],[1450,96,86,1],[1680,64,0,2],
      [1850,80,65,0],[2060,96,110,1],[2280,64,50,2],[2490,96,0,0]
    ]
  },
  {
    name:'FROST FALLS', sky:['#527ace','#b7edff','#edeaff'],
    ability:'TRIPLE STARS', tip:'THROW THREE STARS AT ONCE!',
    length:3648, bats:[325,510,715,940,1110,1290,1520,1700,1890,2110,2300,2490,2760,2970],
    route:[
      [234,64,42,1],[420,80,104,2],[625,96,80,0],[842,48,0,1],
      [997,80,72,2],[1180,96,117,1],[1400,64,0,0],[1580,112,65,2],
      [1810,80,99,1],[2010,64,38,2],[2190,112,105,0],[2420,96,0,1],
      [2620,80,78,2],[2800,112,114,1],[3020,64,0,0]
    ]
  },
  {
    name:'MOONLIT PEAK', sky:['#161748','#7950a1','#f99898'],
    ability:'MOON SHIELD', tip:'BLOCK A HIT EVERY 8 SECONDS!',
    length:4080, bats:[318,470,610,780,940,1060,1250,1440,1610,1780,1940,2100,2340,2510,2670,2820,3020,3200,3410],
    route:[
      [225,80,64,1],[415,96,112,2],[610,64,0,1],[770,96,86,0],
      [962,80,45,2],[1140,112,110,1],[1350,80,76,2],[1525,96,0,0],
      [1715,128,100,1],[1940,80,52,2],[2110,112,118,1],[2315,96,70,0],
      [2510,64,0,2],[2670,128,85,1],[2890,80,115,2],[3055,96,55,1],
      [3250,128,93,0],[3470,64,0,2]
    ]
  }
]
const powerArt = [
  ['####  ####','#ww#  #ww#','#cc#  #cc#','#rr#  #rr#','#rr#  #rr#','#rr####rr#','#prrrrrrp#',' #prrrrp#','  ######'],
  ['       ###','     ##ww#','   ##wwcc#','  #wwwcc#',' #wwcc###','#wwwwcc#','#cc#####','#cwww#',' ####'],
  ['    ##','   #yy#','###ywwy###','#ywwwwwyy#',' #yywwyo#','  #yyyo#',' #yy##oo#',' #o#  #o#',' ##    ##'],
  ['    ##',' ###ww###','#wwccccww#','#wccwwccb#','#wcwwwwcb#','#wccwwccb#',' #ccccbb#','  #cbbb#','   #bb#','    ##']
]
function powerIcon(id,x,y,s=1){
  sprite(powerArt[id],x-5*s,y-5*s,s,{'#':ink,w:'white',c:'#6cefff',b:'#5276ef',r:pink,p:'#ac1752',y:yellow,o:'#ff9233'})
}
const themeColors = [
  'fffada 79d2d7 93e4da 57bbbd 68cebf 42b5aa 319797 72cc58 3db65e 238969 278d68 166763 184860 84d944 4cb749 289461 329555 186459 183d50 53b938 288347 165154 22723d 61ba28 93e62f e1ff66 85db27 c7fd48 a8ed36 caff49 8e4640 713644 b96443',
  'ffe6ab de8586 f4a17d c36279 dc787a ce5a4c a64552 ff9d32 e4532d ae3b44 b84039 96303c 5d2442 ffbd29 ff7527 ca3339 d55029 9b2940 58233c f98122 ba3733 672535 ab3823 ed6b22 ffad24 fff599 ff8f22 ffe077 ffad24 ffe077 8e4640 713644 b96443',
  'f7faff 91b5ea ffffff 779add dcefff 598bc3 4066a2 dfffff 77c5e1 4277bd 5797bc 4365a7 24396a f4ffff a1e7ff 518acc 549fc7 325497 24396a 9adeff 559cd6 294473 4c82cc 8cdfff e7ffff ffffff b9eeff ffffff e7ffff ffffff 456199 314372 7191c2',
  '9c73bc 594384 70539e 463377 694493 39236c 2b2051 9d47b7 6f3199 412271 482671 342055 191938 9a51bd 603294 402475 642e8d 372055 1c193d 703698 3d2565 251a44 4a2080 9144b6 d46bdd ffdcda b558d0 ffa3ee d46bdd ffa3ee 41275a 2b1d44 633775'
].map(row=>row.split(' ').map(hex=>'#'+hex))
const palettes=themeColors.map(row=>Object.fromEntries(themeColors[0].map((color,i)=>[color,row[i]])))
