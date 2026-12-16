import { Color } from 'three'

export type Store = {
  name: string
  kind: 'Bar' | 'Restaurant' | 'Cafe' | 'Shop'
  accent: string
  subtype?: string
  cuisine?: string
}

type Catalog =
  | 'sports'
  | 'pub'
  | 'lounge'
  | 'taproom'
  | 'arcade'
  | 'diner'
  | 'pizza'
  | 'grill'
  | 'noodles'
  | 'cantina'
  | 'bistro'
  | 'espresso'
  | 'tea'
  | 'bakery'
  | 'gelato'
  | 'apparel'
  | 'market'
  | 'florist'
  | 'salon'
  | 'books'
  | 'vinyl'
  | 'tech'
  | 'cellar'
  | 'boutique'
  | 'bikes'
  | 'gallery'
  | 'optical'
  | 'service'

export type Side = -1 | 0 | 1
export const sides = [-1, 1] as const

// A store has a repeatable palette, range of goods, plan, artwork and crowd.
// OSM styles and cuisine tags take precedence over guesses from the name.
function category(shop: Store, variant: number): Catalog {
  const text = [shop.subtype, shop.cuisine, shop.name].join(' ').toLowerCase().replace(/_/g, ' ')
  if (shop.kind === 'Bar') {
    if (/arcade|pins mechanical|game arena/.test(text)) return 'arcade'
    if (/pool hall|billiards/.test(text)) return 'pub'
    if (
      /sports?|varsity|victory|midway|threes|fives|two['’]s|big bar|horseshoe|ugly tuna|high street|out-r-inn|wild wings|the o on lane|ethyl|r bar arena/.test(
        text
      )
    )
      return 'sports'
    if (/brew|tap ?room|lager|ale house|bier/.test(text)) return 'taproom'
    if (
      /nightclub|lounge|music|jazz|cocktail|disco|social|dance|live|spacebar|eupouria|axis|ace of cups|rooftop|ginger rabbit|club 20|comedy club|theatre|soul|hookah/.test(
        text
      )
    )
      return 'lounge'
    if (/pub|irish|tavern|den|scholar|library|saloon|stube/.test(text)) return 'pub'
    return (['pub', 'sports', 'pub', 'taproom'] as const)[variant % 4]
  }
  if (shop.kind === 'Restaurant') {
    if (/taco|mexic|burrito|quesadilla|chipotle|cantina|tex mex|latin american|qdoba/.test(text)) return 'cantina'
    if (/pizza|pizz[ae]ria|pepperoni|slice|donatos|domino/.test(text)) return 'pizza'
    if (
      /asian|nood|ramen|sushi|thai|viet|japan|korea|chinese|hotpot|bibibop|panda express|teriyaki|pho\b|wok/.test(text)
    )
      return 'noodles'
    if (/waffle|diner|dining|breakfast|ihop|denny|pancake|over easy/.test(text)) return 'diner'
    if (
      /fast food|chicken|burger|lunch|bagel|fried|subs|sandwich|deli|hot dog|grill|bbq|wings|shawarma|kebab|gyro|subway/.test(
        text
      )
    )
      return 'grill'
    return 'bistro'
  }
  if (shop.kind === 'Shop' && shop.subtype) {
    const shops: Record<string, Catalog> = {
      bicycle: 'bikes',
      hairdresser: 'salon',
      beauty: 'salon',
      tattoo: 'salon',
      piercing: 'salon',
      pet_grooming: 'salon',
      clothes: 'apparel',
      shoes: 'apparel',
      sports: 'apparel',
      second_hand: 'apparel',
      tailor: 'apparel',
      mobile_phone: 'tech',
      electronics: 'tech',
      copyshop: 'tech',
      computer: 'tech',
      telecommunication: 'tech',
      music: 'vinyl',
      florist: 'florist',
      books: 'books',
      garden_centre: 'florist',
      optician: 'optical',
      jewelry: 'optical',
      art: 'gallery',
      wine: 'cellar',
      alcohol: 'cellar',
      tyres: 'service',
      car_repair: 'service',
      car_parts: 'service',
      laundry: 'service',
      gift: 'boutique',
      pharmacy: 'boutique',
      chemist: 'boutique',
      convenience: 'market',
      supermarket: 'market',
      food: 'market',
      deli: 'market',
      pet: 'market',
      department_store: 'market',
    }
    if (Object.hasOwn(shops, shop.subtype)) return shops[shop.subtype]
  }
  if (/gelato|ice cream|creamery|crmd|custard|sorbet|frozen yogurt/.test(text)) return 'gelato'
  if (
    /pastry|bakery|cookies|doughnut|donut|bagel|confectionery|bread|cakes?|macaron|chocolate|cinnabon|dessert/.test(
      text
    )
  )
    return 'bakery'
  if (shop.kind === 'Cafe' || shop.subtype === 'coffee')
    return /tea|bubble|milk ?tea|juice|boba|smoothie|matcha|tapioca/.test(text) ? 'tea' : 'espresso'
  if (
    /market|convenience|chemist|grocery|drug|pharmacy|supermarket|greengrocer|pet |food|mart|carryout|dairy/.test(text)
  )
    return 'market'
  if (/beauty|barber|salon|nail|hair|tattoo|spa |waxing|tanning|piercing/.test(text)) return 'salon'
  if (/books|bookshop|book store|bookseller|barnes & noble/.test(text)) return 'books'
  if (/flower|florist|garden|floral|nursery/.test(text)) return 'florist'
  if (
    /clothes|apparel|sport|buckeye|traditions|shoe|vintage|thrift|second hand|clothing|menswear|team store|tailor|uniform/.test(
      text
    )
  )
    return 'apparel'
  if (/vinyl|records|music|cd shop/.test(text)) return 'vinyl'
  if (/mobile|cellular|phone|electronic|computer|wireless|print|copyshop/.test(text)) return 'tech'
  if (/alcohol|liquor|wine|spirits|beer|bottle/.test(text)) return 'cellar'
  if (/bicycle|cyclery|bike/.test(text)) return 'bikes'
  if (/optical|optician|glasses|eyewear|jewel/.test(text)) return 'optical'
  if (/art |gallery|craft|exhibit/.test(text)) return 'gallery'
  if (/car repair|car parts|automotive|tyre|tire|laundry|laundromat/.test(text)) return 'service'
  return 'boutique'
}

export const charcoal = 0x25262c,
  ivory = 0xf4dfbd,
  brass = 0xc69a61,
  steel = 0x979597,
  milk = 0xfff7e2
export const colors = {
  berry: 0xad1b36,
  copper: 0xc56334,
  honey: 0xd08b3e,
  ink: 0x263e5b,
  atlas: 0x396969,
  sky: 0x588ca8,
  jade: 0x395e47,
  sage: 0x7c9c6f,
  blush: 0xc87877,
  plum: 0x63364d,
}

export function theme(shop: Store) {
  let hash = 2166136261
  for (const letter of shop.kind + shop.name) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619) >>> 0
  let state = hash
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)]
  const type = category(shop, hash)
  const bar = shop.kind === 'Bar',
    retail = shop.kind === 'Shop' && !['bakery', 'gelato', 'espresso', 'tea'].includes(type)
  const cafe = !retail && !bar && shop.kind !== 'Restaurant'
  const lounge = type === 'lounge',
    diner = type === 'diner',
    tea = type === 'tea' || type === 'gelato'
  const vintage = type === 'pub' || type === 'bistro' || type === 'books' || type === 'bakery'
  const industrial =
    type === 'sports' || type === 'taproom' || type === 'arcade' || type === 'grill' || type === 'bikes'
  const soft = tea || type === 'florist' || type === 'salon' || type === 'optical'
  const dark = bar || type === 'noodles' || type === 'vinyl' || (type === 'bistro' && hash % 3 === 0)
  const oak = dark ? pick([0x77392a, 0x754230, 0x512c22]) : pick([0xbb8249, 0xc49360, 0xa96b42, 0xca9754])
  const timber = dark ? pick([0x452319, 0x542822, 0x49312b]) : pick([0x673727, 0x78442c, 0x664233])
  const palette = soft
    ? [0xdd8885, 0x76b2aa, 0xe2ad76, 0x738d78]
    : dark
      ? [0x225657, 0xa32935, 0x273f5f, 0x7b2236, 0x415836]
      : Object.values(colors)
  const base = new Color(shop.accent)
  const paint = base
    .clone()
    .lerp(new Color(pick(palette)), soft ? 0.45 : 0.19)
    .getHex()
  const fabric = pick([paint, paint, ...palette])
  const wall = dark
    ? pick([0x4c3933, 0x50352f, 0x433032, 0x2a3a43])
    : pick([0xdccbb1, 0xf3dac3, 0xc7c8b4, 0xead7b6, 0xe8d4c5])
  const floor = diner
    ? 'check'
    : lounge || type === 'arcade'
      ? 'slate'
      : industrial && random() > 0.3
        ? 'slate'
        : soft || type === 'market' || type === 'grill'
          ? 'stone'
          : 'plank'
  const floorTone = floor === 'plank' ? oak : floor === 'check' ? 0xeeeadb : floor === 'slate' ? 0x736663 : 0xbcae9d
  const brick = type === 'pizza' || industrial || type === 'pub' || (type === 'espresso' && random() > 0.5)
  const width = (bar ? 6.35 : retail ? 5.5 : cafe ? 5 : 5.83) + Math.round(random() * 6) * 0.17
  const depth = (bar ? 8.25 : retail ? 7.2 : cafe ? 6.18 : 7.2) + Math.round(random() * 8) * 0.19
  const ceiling = 3.93 + (industrial ? 0.41 : 0) + (hash % 3) * 0.12
  const side: Side = retail
    ? 0
    : type === 'lounge' || type === 'arcade' || /pool hall|billiards/i.test(shop.name) || hash % 5 >= 2
      ? pick(sides)
      : 0
  const woodPanel = type === 'pub' || type === 'books' || type === 'noodles' || (vintage && hash % 2 === 0)
  const bold = industrial || type === 'market' || diner || type === 'tech'
  return {
    shop,
    type,
    hash,
    random,
    pick,
    bar,
    retail,
    cafe,
    soft,
    diner,
    lounge,
    industrial,
    dark,
    vintage,
    oak,
    timber,
    paint,
    fabric,
    wall,
    brick,
    floor,
    floorTone,
    width,
    depth,
    ceiling,
    side,
    woodPanel,
    bold,
  }
}
export type Theme = ReturnType<typeof theme>
