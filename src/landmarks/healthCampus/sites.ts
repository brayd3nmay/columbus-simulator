// The photograph number is the Ohio State campus GIS building number.
// https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
// Coordinates are measured OSM frames. Positive yaw turns the local north
// axis toward the west. Elevation is sampled at the indicated origin.
type Parcel=[id:string,photo:string,caption:string,x:number,z:number,yaw:number]
export const sites={
  campbell:   ['a4150873',   '018','Campbell Hall',-326.3,-1418.3,.149],
  shelter:    ['a1382867942','1023','Herrick Drive Transit Hub',-519.4,-1404.8,.149],
  garage:     ['a325864314', '287','Neil Avenue Garage',-461,-1403.2,.149],
  biosci:     ['a755845620', '132','393 Herrick Drive',-487.1,-1339.8,.149],
  aronoff:    ['a308409468', '131','Aronoff Laboratory',-408.7,-1307.5,.149],
  jennings:   ['a747411226', '014','Jennings Hall',-320.8,-1305.1,.149],
  postle:     ['a741614856', '024','Postle Hall',-349.8,-1207.3,.149],
  optometry:  ['a1398566070','1041','Optometry Clinic',-178.3,-1149.1,.041],
  starling:   ['a742104918', '176','Starling-Loving Hall',-368.6,-1105.9,.149],
  hamilton:   ['a308409516', '038','Hamilton Hall',-314.3,-1096.8,.1487],
  meiling:    ['a308409208', '281','Meiling Hall',-417.4,-1014.7,-.049],
  newton:     ['a308409226', '275','Newton Hall',-241.6,-1000.3,.149],
  graves:     ['a308408858', '277','Graves Hall',-320.7,-987.7,.0161],
  heminger:   ['a2013492510','1069','Jane E. Heminger Hall',-237.3,-958,.149],
  diner:      ['a753419488','','HangOverEasy',-199.6,-1123.8,.149],
  bagels:     ['a747105484','',"Bruegger's Bagels",-189.6,-1071,.149],
  pizza:      ['a747105478','0877',"Adriatico’s",-185,-1057.6,.0755],
} satisfies Record<string,Parcel>
export type Key=keyof typeof sites
