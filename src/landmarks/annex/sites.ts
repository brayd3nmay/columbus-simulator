// Local axes fitted to the OSM rings and USGS 3DEP Ohio 2022 surface.
// Each key stores an OSM id, OSU GIS building number, display caption,
// x and z in the city grid, yaw and a neighbourhood for detail culling.
// https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
// Lazarus occupies a block that climbs nearly seven metres across its width.
// Its laser-surveyed roof heights use one datum, independent of curb elevation.
export const lazarusDatum=17.35
type Parcel=[id:string,number:string,caption:string,x:number,z:number,yaw:number,area:number,datum?:number]
export const sites={
  persons:  ['a308409614', '1057','Persons Building',74.8,-1100.2,-.0476,0],
  scholars: ['a308409622', '927','1615 Highland St',77.5,-1087.7,-.0469,0],
  highland: ['a652342662', '1021','1596 Highland St',108.4,-1054.1,-.0484,0],
  west33:   ['a897172428', '193','33 W 11th Avenue',332.6,-1112.2,.1537,0],
  west53:   ['a897172432', '902','53 W 11th Avenue',280.6,-1124.8,-.0599,0],
  west45:   ['a897172434', '964','45 W 11th Avenue',291.9,-1124.9,-.0766,0],
  west75:   ['a1072262894','1068','75 W 11th Avenue',220.3,-1130.7,-.056,0],
  graham:   ['a936298098', '2593','Graham Elementary & Middle School',633.2,-1840.9,.4552,1],
  knight:   ['a1139011192','961','Knight House',587.3,-1694.2,-.054,1],
  east237:  ['a1543578114','889','237 E 17th Avenue',866.7,-1841.2,-.0673,1],
  east420:  ['a1226221120','7034','Metro at Indianola',1276.5,-2095.8,-.0658,2],
  lazarus:  ['a17058277',  '991','Lazarus',938.4,2846,.1484,3,lazarusDatum],
  town:     ['a462465826', '2313','250 E Town St',1616.4,2792.4,.1545,4],
  family:   ['a1551332912','933','Schoenbaum Family Center',951.4,-501.1,-.0583,5],
  thurber:  ['a21497937',  '2625','Westminster-Thurber',56.1,1025.4,.5112,6],
  dodridge: ['a1551372060','2314','95 E Dodridge St',227.9,-3542.8,.2149,7],
  extension:['a1837427846','380','Community Extension Center',2917.6,1564.6,-.0721,8],
} satisfies Record<string,Parcel>
export type Key=keyof typeof sites
