// Building names and addresses are matched to OpenStreetMap geometry using
// https://www.osu.edu/a-z-list and the January 2026 Columbus campus map.
// Roof forms were checked against the 2025 City of Columbus public orthoimagery.
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
export const addresses = {
  'a308408346': ['Morrison Tower', '196 W 11th Avenue'],
  'a308408348': ['Mack Hall', '1698 Neil Avenue'],
  'a308408358': ['Baker Hall', '93, 113 & 129 W 12th Avenue'],
  'a14142691': ['Hale Hall', '154 W 12th Avenue'],
  'a308408932': ['Jesse Owens South', '175 W 11th Avenue'],
  'a308408944': ['Drinko Hall', '55 W 12th Avenue'],
  'a308409046': ['Kuhn Honors & Scholars House', '220 W 12th Avenue'],
  'a308409300': ['Smith-Steeb Hall', '80 W 11th Avenue'],
  'a308409578': ['Siebert Hall', '184 W 11th Avenue'],
  'a463953790': ['Park-Stradley Hall', '120 W 11th Avenue'],
  'a464143354': ['Residence on Tenth', '230 W 10th Avenue'],
  'a464143356': ['Worthington Building', '203 W 10th Avenue'],
  'a747095454': ['11th Avenue Garage', '229 W 11th Avenue'],
  'a753419492': ['Younkin Success Center', '1640 Neil Avenue'],
  'a754800624': ['Neil Building', '1578 Neil Avenue'],
  'a867719880': ['Fechko House', '220–222 W 11th Avenue'],
  'a890100134': ['Bradley Hall', '221 W 12th Avenue'],
  'a890100136': ['Paterson Hall', '191 W 12th Avenue'],
  'a890100138': ['Kennedy Commons', '251 W 12th Avenue'],
  'a890100140': ['Oxley Hall', '1712 Neil Avenue'],
  'a890100142': ['Canfield Hall', '236 W 11th Avenue'],
  'a897172436': ['German House', '141 W 11th Avenue'],
  'a1022360370': ['Scholars House East', '221 W 10th Avenue'],
  'a1022360372': ['Hanley House', '225 W 10th Avenue'],
  'a1022360374': ['Pomerene House', '231 W 10th Avenue'],
  'a1022360376': ['Scholars House West', '239 W 10th Avenue']
} as const

export type Hall = keyof typeof addresses
