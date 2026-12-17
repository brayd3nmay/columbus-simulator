// OSM IDs for the open structures covered by the geometric collision pass.
// The field tower, the carousel and the outdoor pavilion in Bicentennial
// Park are roofs on the map, so they do not always have a building mass.
export const parkHeights:Record<string,number>={
  a1243253946:3.18,a1243253942:6.8, // Lincoln Tower Park
  a1308242438:3.83,                // Grandview Heights pool
  a2449282452:5.15,a2449282454:5.15, // Dorrian Green
  a3135946286:5.7,a927780414:8.1, // North Bank Pavilion
  a1545642296:3.65,a1545642298:3.65,a1545642300:3.65,a1545642302:3.65,
  a722045032:14.45,a1106964650:3.45,a1133809118:.18,a1048276164:5.3,
  a996302206:10.3, // Bicentennial Park
}
export const riverParkIds=Object.keys(parkHeights)
