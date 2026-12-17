import type { Venue } from './data.ts'

export type Room = 'thompson' | 'overlook' | 'union' | 'orton' | 'rotunda' | 'market' | 'theatre' | 'cosi' | 'sel' | 'convention'
export const venueRooms={
  donuts:'Donut counter & café',newport:'Main floor & balcony',outrinn:'Tavern & patio',ethyl:'Coffee bar & mezzanine'
} as const
export type Place = {
  name: string
  district: string
  eye: [number, number, number]
  target: [number, number, number]
  walk: [number, number, number, number] // x, z, look-at x, look-at z
  doors?: [number, number][]
  room?: Room | 'field' | 'shop'
  building?: string
  aliases?: string
  category?: Venue['kind'] | 'Greek'
  business?: Venue
  venueRoom?: keyof typeof venueRooms
  parent?: Place
}

const campus = 'Ohio State'
export const places: Place[] = [
  {
    name:'Ohio Stadium', district:campus, eye:[-834,167,-2162],target:[-660.7,34,-1850.7],
    walk:[-639,-2031,-645,-1990],doors:[[-645,-1990],[-678,-1707]],room:'field',
    building:'a3278381', aliases:'football horseshoe buckeyes osu the shoe michigan wolverines the game 2026'
  },
  {
    name:'The Oval', district:campus, eye:[180,101,-1505], target:[-79,9,-1604],
    walk:[-73,-1608,-202,-1585],aliases:'campus long walk'
  },
  {
    name:'Thompson Library',district:campus,eye:[-86,42,-1529],target:[-237,16,-1586],
    walk:[-180,-1594.1,-203.96,-1590.49],doors:[[-203.96,-1590.49],[-204.7,-1595.43],[-203.21,-1585.55],[-292,-1577.3]],room:'thompson',
    building:'a60344616',aliases:'grand reading room books'
  },
  {
    name:'Thompson Overlook',district:campus,eye:[-298,36.6,-1589],target:[-349,37.9,-1558],
    walk:[-302,-1576,-292,-1577.3],doors:[[-292,-1577.3]],room:'overlook',
    aliases:'sunset west library view Lincoln Tower Thompson Library 11th floor level 11 campus reading room 1120'
  },
  {
    name:'Mirror Lake',district:campus,eye:[-156,52,-1385],target:[-202,1,-1451],
    walk:[-177,-1411,-186,-1449],aliases:'fountain'
  },
  {
    name:'Orton Hall',district:campus,eye:[-40,28,-1567],target:[4,12,-1488],
    walk:[-4.2,-1526.5,.94,-1497],doors:[[.94,-1497]],room:'orton',
    building:'a280677872',aliases:'geological museum dinosaur fossils'
  },
  {
    name:'Ohio Union',district:campus,eye:[410,49,-1453],target:[315,9,-1405],
    walk:[349,-1410,331,-1407],doors:[[331.4,-1407.4],[261,-1405.5],[263,-1389]],
    room:'union',building:'a308409238',aliases:'great hall ballroom'
  },
  {
    name:'University Hall',district:campus,eye:[-144,39,-1634],target:[-206,16,-1725],
    walk:[-199,-1665,-206,-1709],building:'a100116360'
  },
  {
    name:'18th Avenue Library',district:campus,eye:[-52,27,-1828],target:[-108,10,-1849],
    walk:[-72.4,-1855.69,-97.25,-1851.5],doors:[[-97.25,-1851.5]],room:'sel',
    building:'a308409612',aliases:'SEL Science and Engineering Library Research Commons Terra Byte Café 18th Ave'
  },
  {
    name:'Math Tower',district:campus,eye:[-140,15,-1787],target:[-205,15,-1832],
    walk:[-212.5,-1867,-210,-1852],building:'a77834942',aliases:'Mathematics Tower'
  },
  {
    name:'Scott Laboratory',district:campus,eye:[-150,35,-1825],target:[-181,12,-1914],
    walk:[-168,-1875,-180,-1910],building:'a4150867',aliases:'Scott Lab'
  },
  {
    name:'Caldwell Laboratory',district:campus,eye:[-324,25,-1974],target:[-261,9,-1937],
    walk:[-311,-1965,-285,-1950],building:'a317362866',aliases:'Caldwell Lab'
  },
  {
    name:'Schottenstein Center',district:campus,eye:[-944,91,-2342],target:[-1106,15,-2515],
    walk:[-1020,-2442,-1045,-2467],building:'a60345126',aliases:'Value City Arena the Schott basketball hockey concert'
  },
  {
    name:'St. John Arena',district:campus,eye:[-568,97,-2033],target:[-640,14,-2268],
    walk:[-598,-2165,-609,-2219],building:'a308409290',aliases:'Saint John arena French field house'
  },
  {
    name:'Tom W. Davis Tower',district:campus,eye:[-52,21,-2150],target:[-81,10,-2217],
    walk:[-75.09,-2155,-81,-2220],building:'a1077194156',aliases:'Clock tower North Campus Town Square'
  },
  {
    name:'Fisher College of Business',district:campus,eye:[-319,69,-2059],target:[-336,9,-2182],
    walk:[-329.5,-2129,-338,-2189],building:'a317485006',aliases:'Fisher Hall'
  },
  {
    name:'Wexner Medical Center',district:campus,eye:[-975,72,-876],target:[-762,58,-1097],
    walk:[-767,-1019,-738,-1078],building:'a1769411296',aliases:'University Hospital James College of Medicine'
  },
  {
    name:'Lincoln Tower Park',district:campus,eye:[-653,59,-1554],target:[-648,3,-1660],
    walk:[-617.6,-1639.9,-615.9,-1628],aliases:'tennis basketball volleyball courts sports fields'
  },
  {
    name:'Morrill & Lincoln Towers',district:campus,eye:[-612,88,-1484],target:[-832,25,-1590],
    walk:[-738,-1521,-850,-1510],building:'a86795968',aliases:'residence hall dorms west campus lincoln tower park tennis soccer'
  },
  {
    name:'RPAC',district:campus,eye:[-542,41,-1813],target:[-499,10,-1669],
    walk:[-503,-1716,-512,-1682],building:'a96416954',aliases:'recreation physical activity center PAES McCorkle Aquatic Pavilion fitness pools track'
  },
  {
    name:'Wexner Center for the Arts',district:campus,eye:[215,10,-1634],target:[209,7,-1674],
    walk:[220,-1642,216,-1674],building:'a1075077694',aliases:'art gallery museum wex arts district mershon auditorium 15th high whispering wall'
  },
  {
    name:'15th & High',district:'University District',eye:[313.5,17,-1699.1],target:[315.4,1,-1674.2],
    walk:[322.4,-1678.5,279,-1665.5],aliases:'15th High East 15th Avenue gateway campus entrance limestone piers'
  },
  {
    name:'Greek Row',district:'University District',eye:[592,8,-1655],target:[648,6,-1684],
    walk:[535,-1665,620,-1652],aliases:'Greek Life fraternities frat houses sororities east 15th avenue'
  },
  {
    name:'High Street',district:'University District',eye:[364,6,-1427],target:[395,3,-1396],
    walk:[370.3,-1372,392,-1396],aliases:'campus bars restaurants shopping N High'
  },
  {
    name:'Short North',district:'Arts District',eye:[668,9,529],target:[685,6,622],
    walk:[674.5,561,683,616],aliases:'high street arches'
  },
  {
    name:'Goodale Park',district:'Victorian Village',eye:[684,101,1151],target:[511,0,967],
    walk:[478,924,525,932]
  },
  {
    name:'North Market',district:'Arena District',eye:[597,48,1380],target:[651,5,1443],
    walk:[634.8,1454.5,640.5,1454.83],doors:[[642.2,1423.17],[640.5,1454.83],[639.04,1481.97]],
    room:'market',building:'a122959330',aliases:'downtown market hall food'
  },
  {
    name:'Greater Columbus Convention Center',district:'Downtown',eye:[994,30,1770],target:[961,10,1711],
    walk:[966.15,1733.14,963.94,1717.67],doors:[[964.11,1718.86]],
    room:'convention',building:'a80955220',aliases:'GCCC South Café and Marketplace Nationwide Boulevard food court'
  },
  {
    name:'Nationwide Arena',district:'Arena District',eye:[691,140,1963],target:[502,16,1751],
    walk:[650,1779,599,1775],building:'a60533074'
  },
  {
    name:'Huntington Park',district:'Arena District',eye:[201,194,1963],target:[87,7,1811],
    walk:[70,1814,141,1856],building:'a1441330638',aliases:'clippers baseball stadium'
  },
  {
    name:'ScottsMiracle-Gro Field',district:'Arena District',eye:[-292,210,2016],target:[-421,8,1843],
    walk:[-426,1834,-368,1861],building:'a23002169',aliases:'Columbus Crew soccer stadium lower.com field'
  },
  {
    name:'Downtown',district:'Columbus',eye:[349,105,3044],target:[949,84,2528],
    walk:[593.6,3058.4,597.3,3055.78],aliases:'skyline city center scioto river'
  },
  {
    name:'LeVeque Tower',district:'Downtown',eye:[592,128,2691],target:[839,84,2519],
    walk:[814,2563,839,2519],building:'a1505342214'
  },
  {
    name:'Ohio Statehouse',district:'Capitol Square',eye:[1002,80,2729],target:[1102,16,2631],
    walk:[1047,2639,1079,2635],doors:[[1069,2636.3],[1177,2619]],room:'rotunda',
    building:'a60345762',aliases:'rotunda atrium capitol'
  },
  {
    name:'Ohio Theatre',district:'Capitol Square',eye:[1096,7,2734],target:[1111,9,2758],
    walk:[1109,2743,1110.59,2757.48],doors:[[1110.59,2757.48]],room:'theatre',building:'a76041674',aliases:'theater auditorium'
  },
  {
    name:'COSI',district:'Franklinton',eye:[229,99,2933],target:[463.1,11,2812],
    walk:[393.29,2818.04,417.25,2814.87],doors:[[417.25,2814.87]],room:'cosi',building:'a65746300',
    aliases:'center of science and industry pendulum ocean museum'
  },
  {
    name:'Columbus Commons',district:'Downtown',eye:[1120,94,3018],target:[1128,4,2898],
    walk:[1133,2871,1119,2841],aliases:'John F. Wolfe concert pavilion carousel park'
  },
  {
    name:'Bicentennial Park',district:'Downtown',eye:[668,48,3251],target:[692,2,3161],
    walk:[702,3181,691,3168],aliases:'Scioto Mile fountains pavilion riverfront'
  },
  {
    name:'Scioto Mile',district:'Downtown',eye:[391,31,3324],target:[472,1,3214],
    walk:[776.5,2827,774,2857],aliases:'Main Street bridge deer riverfront promenade'
  }
]
export const stadium = places[0]
export const interiors = places.filter(p=>p.room)
export const districts = [
  ['Ohio State',-240,-1660],['North Campus',-205,-2760],['University District',970,-1810],
  ['Weinland Park',1120,-337],['Harrison West',-353,173],['Victorian Village',230,626],
  ['Short North',712,842],['Arena District',94,1770],['Franklinton',-741,2910],
  ['Downtown',1153,2573],['German Village',1440,3992],['Old North Columbus',620,-3900],
  ['Grandview Heights',-2445,361],['West Campus',-2230,-2130],['Italian Village',1234,835],
  ['Milo-Grogan',2241,181],['Discovery District',2093,2691],['Brewery District',773,3822],
  ['King-Lincoln',2793,2049],['Glen Echo',1600,-3440],['Fairgrounds',2460,-1866]
] as const

export function near(x:number,z:number) {
  let closest:number=Infinity, district:string='Columbus'
  for (const [name,a,b] of districts) {
    const distance=(a-x)**2+(b-z)**2
    if(distance<closest){closest=distance;district=name}
  }
  return district
}
