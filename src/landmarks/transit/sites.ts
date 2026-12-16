// OSM public_transport shelter polygons (including roofs omitted by the
// building bake), plus the two named Cota shelters on Cleveland Avenue.
// Length follows the longest edge. The azimuth turns local +z toward the curb.
// Street labels checked against https://cota.com/data/ and
// https://ttm.osu.edu/cabs-bus-stop-list. No live arrivals or schedule data.
type Style = 'campus' | 'city' | 'high' | 'express' | 'capitol'
export type Site = {
  id:string, x:number, z:number, angle:number, width:number, depth:number,
  style:Style, name:string, street:string, bin:boolean, lit:boolean
}

function stop(id:string,x:number,z:number,angle:number,width:number,depth:number,
  style:Style,name:string,street:string,bin=false,lit=true):Site {
  return {id,x,z,angle,width,depth,style,name,street,bin,lit}
}

export const sites:Site[] = [
  stop('a741322344',-529.20,-1724.51,1.71836,4.49,2.13,'campus','RPAC','Tuttle Park Place'),
  stop('a1091183638',-1594.73,-3441.16,-1.19932,8.85,3.59,'campus','Buckeye Lot','North Campus'),
  stop('a1108709126',184.88,-1424.47,1.72985,8.90,3.76,'campus','Ohio Union','College Rd  /  Southbound'),
  stop('a1108709128',207.50,-1430.22,-1.40674,9.00,3.97,'campus','Ohio Union','College Rd  /  Northbound'),
  stop('a1108709134',-41.81,-2110.68,-0.07518,7.73,2.32,'campus','Blackburn House','Woodruff Ave  /  Westbound'),
  stop('a1108709136',-102.38,-2094.26,3.06770,7.72,2.32,'campus','Fontana Lab','Woodruff Ave  /  Eastbound'),
  stop('a2772839934',-2228.16,-1402.77,3.07523,6.34,2.19,'campus','Kinnear Rd Lot','West Campus'),
  stop('a2985930268',121.50,-1967.79,-1.42687,5.62,3.91,'campus','Arps Hall','College Rd  /  Northbound'),
  stop('a2726347560',989.93,2594.65,-1.42372,12.01,3.40,'capitol','South High St','East Broad St  /  Capitol Square'),
  stop('a2726347568',1191.72,2542.37,1.71342,5.85,1.22,'capitol','South Third St','East Broad St  /  Capitol Square'),
  stop('a2726347570',1016.71,2537.23,-3.00300,9.84,2.63,'capitol','East Broad St','South High St  /  Capitol Square'),
  stop('a1831156754',-2200.03,3041.94,-2.99572,4.27,1.81,'city','West Broad St','South Central Ave'),
  stop('a1831156856',-2261.51,3028.00,0.10784,3.53,1.32,'city','West Broad St','North Central Ave'),
  stop('a1834250190',-2507.41,3090.06,-2.99970,3.69,1.58,'city','West Broad St','Stevens Ave'),
  stop('a1835446370',-2444.18,2371.36,3.10882,3.67,1.40,'city','McKinley Park','McKinley Ave'),
  stop('a1837302000',2935.38,2221.70,0.16781,3.72,1.40,'city','East Broad St','North 17th St'),
  stop('a1837302082',2640.94,1980.89,-3.01005,5.88,2.69,'city','East Long St','Hamilton Ave'),
  stop('a1837427814',2776.02,1565.60,3.13378,3.84,1.52,'city','Mount Vernon Ave','North Garfield Ave'),
  stop('a2647534086',-227.46,-2346.64,3.08673,3.47,1.20,'city','West Lane Ave','Neil Ave'),
  stop('a2374084246',1828.95,1700.65,1.52687,8.20,1.60,'express','Cleveland Ave','Mount Vernon Ave'),
  stop('a2374084248',1850.11,1720.54,-1.63307,8.52,1.83,'express','Cleveland Ave','Mount Vernon Ave'),
  stop('a1114251836',1112.58,3421.11,-1.44336,7.24,3.01,'high','South High St','Mound St',true),
  stop('a1114251838',1091.39,3424.57,1.69771,6.80,3.01,'high','South High St','Mound St',true),
  stop('a2935804976',-26.20,-1154.88,3.09214,6.90,2.80,'high','West 11th Ave','Worthington St  /  8164',false,false),
  stop('a2935804978',2.20,-1173.14,-0.03205,6.56,2.19,'high','West 11th Ave','Worthington St  /  8163',true),
]

// High Street already supplies the two shelters west of the road.
export const transitIds:string[] = [...sites.map(s=>s.id),'a2725538536','a2900319236']
