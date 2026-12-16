import { bikeStand, north, south, steel, west } from '../northCampus/structure'
import { bay } from '../stadium/geometry'
import { calcite, type Parcel } from './site'

// Directory addresses from the public campus building layer. Signs and
// racks are offset to the lawn side of the mapped walkways. The supports
// descend to the local grade, including the slope on Woodruff Avenue.
// https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
// https://maps.osu.edu/components/building_photos/building-image-147.jpg
// https://physics.osu.edu/news/celebrating-20-years-physics-research-building
function placard(m:Parcel,x:number,z:number,angle:number,address:string,lines:string[]) {
  const f=bay(x,z,angle)
  const y=m.localGrade(f,0,0)
  const mid=y+1.34
  for(const s of [-1,1]){
    m.solid.box(f,s*.924,y+.608,0,.088,2.359,.109,steel)
    for(const k of [1.036,1.652])m.solid.box(f,s*.924,y+k,0,.146,.061,.151,calcite)
  }
  m.solid.box(f,0,mid,0,1.791,1.177,.126,0x841d26)
  m.solid.box(f,0,mid-.101,0,1.744,.994,.166,0x393739)
  for(const s of [-1,1]){
    const front=s===1?f:bay(x,z,angle+north)
    m.words(front,address,0,mid+.492,.077,1.429,.137)
    lines.forEach((line,j)=>{
      const w=Math.min(1.49,line.length*.083)
      m.words(front,line,-.721+w/2,mid+.138-j*.193,.101,w,.173)
    })
  }
}

export function forecourt(m:Parcel,id:string) {
  m.fitRoof(1,1)
  switch(id) {
    case 'a308409428':
      placard(m,-7.55,-46.55,2.531,'191 W Woodruff Ave',['Physics Research','Building'])
      bikeStand(m,bay(21.9,46.5,south))
      break
    case 'a1273465634':
      placard(m,25.2,23.3,south,'140 W 19th Ave',['Mars G. Fontana','Laboratories'])
      break
    case 'a663865190':
      placard(m,18,32,1.222,'151 W Woodruff Ave',['CBEC','Koffolt Laboratories'])
      break
    case 'a308408714':
      placard(m,3.1,31.5,-.244,'120 W 18th Ave',['Richard F. Celeste','Laboratory','of Chemistry'])
      break
    case 'a308408822':
      placard(m,19.1,23.5,south,'100 W 18th Ave',['Newman & Wolfrom','Laboratory','of Chemistry'])
      break
    case 'a308409312':
      placard(m,-5.4,49.6,south,'174 W 18th Ave',['Smith Laboratory'])
      break
    case 'a308409150':
      bikeStand(m,bay(-17.7,-24,west))
      break
  }
}
