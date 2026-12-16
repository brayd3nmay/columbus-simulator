// Matched the university's 2026–27 chapter directory and housing roster to
// Franklin County LBRS address points, OSM outlines and Columbus aerials.
// https://sfl.osu.edu/housing/
// https://sfl.osu.edu/about-us/chapters/
// https://gis.franklincountyohio.gov/hosting/rest/services/Addressing/LBRS/FeatureServer/0
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
// Public house names are distinct from university housing exemption status.
// The two Iuka entrances share an OSM outline, so they share a building id.
// Current tenants supersede old map names, e.g. https://oxosu.org/about
// https://osu.pilambdaphi.org/about and https://osu.deltasig.org/
// The elevation drawn for each house is identified by its collection module.
// Architectural references include https://moody-eng.com/beta-theta-pi-chapter-house
// and https://osu.kappadelta.org/. Facades, dimensions and landscaping are approximate.

type Kind = 'Fraternity' | 'Sorority'
type Collection = 'east' | 'indianola' | 'south' | 'iuka' | 'fifteenth'
type Walk = [number, number, number, number]

function house(name: string, letters: string, id: string, kind: Kind, x: number, z: number,
  walk: Walk, heading: number, frontage: number, collection: Collection, wall: number) {
  return {name, letters, id, kind, x, z, walk, heading, frontage, collection, wall}
}

export type Chapter = ReturnType<typeof house>

export const chapters: Chapter[] = [
  house('Alpha Chi Omega', 'ΑΧΩ', 'a1554415504', 'Sorority', 590.4, -1622.8,
    [586.8, -1650.1, 590.9, -1631.9], 177, 25.0, 'fifteenth', 0xb36c54),
  house('Alpha Delta Pi', 'ΑΔΠ', 'a1530048088', 'Sorority', 671.4, -1563.0,
    [669.2, -1528.1, 670.3, -1545.5], -3, 6.6, 'indianola', 0x93493b),
  house('Alpha Epsilon Phi', 'ΑΕΦ', 'a1139011968', 'Sorority', 764.6, -1866.2,
    [766.7, -1836.4, 763.8, -1857.8], -6, 24.9, 'indianola', 0xba7352),
  house('Alpha Gamma Delta', 'ΑΓΔ', 'a1066142914', 'Sorority', 737.6, -1681.2,
    [704.9, -1688.5, 725.55, -1681.10], -94, 17.3, 'indianola', 0x985746),
  house('Alpha Phi', 'ΑΦ', 'a1066140904', 'Sorority', 654.5, -1687.6,
    [653.8, -1658.8, 654.7, -1676.8], -3, 19.8, 'fifteenth', 0x97503e),
  house('Alpha Xi Delta', 'ΑΞΔ', 'a1139006054', 'Sorority', 523.8, -1698.5,
    [522.1, -1668.6, 522.1, -1685.7], -5, 11.3, 'south', 0xe6d5ae),
  house('Chi Omega', 'ΧΩ', 'a1066143810', 'Sorority', 724.5, -1556.3,
    [693.8, -1555.5, 716.0, -1559.2], -93, 34.6, 'indianola', 0xa3543f),
  house('Delta Gamma', 'ΔΓ', 'a1066141018', 'Sorority', 646.4, -1613.1,
    [649.3, -1645.1, 648.2, -1629.1], 176, 21.1, 'south', 0x974f3d),
  house('Delta Zeta', 'ΔΖ', 'a1066140730', 'Sorority', 835.6, -1677.5,
    [835.0, -1648.5, 835.8, -1663.5], -3, 17.9, 'south', 0xdccab2),
  house('Gamma Phi Beta', 'ΓΦΒ', 'a1554415662', 'Sorority', 442.9, -1633.7,
    [444.5, -1657.8, 443.8, -1644.8], 177, 9.5, 'south', 0xb69a87),
  house('Kappa Alpha Theta', 'ΚΑΘ', 'a1139011222', 'Sorority', 670.9, -1758.9,
    [705.0, -1757.5, 687.5, -1751.2], 86, 14.1, 'indianola', 0xb3795c),
  house('Kappa Delta', 'ΚΔ', 'a1066142308', 'Sorority', 614.0, -1692.4,
    [616.4, -1660.2, 617.3, -1678.2], -3, 20.0, 'south', 0xe6d8c6),
  house('Kappa Kappa Gamma', 'ΚΚΓ', 'a1554415660', 'Sorority', 466.6, -1623.3,
    [466.2, -1659.2, 468.0, -1637.3], 177, 9.6, 'south', 0x964b37),
  house('Pi Beta Phi', 'ΠΒΦ', 'a1066142436', 'Sorority', 679.4, -1713.2,
    [703.5, -1707.6, 689.5, -1708.3], 87, 15.0, 'indianola', 0xac5a44),
  house('Tri Delta', 'ΔΔΔ', 'a1066142514', 'Sorority', 892.6, -1606.5,
    [894.0, -1641.8, 893.2, -1617.8], 178, 24.1, 'south', 0xb56246),
  house('Zeta Tau Alpha', 'ΖΤΑ', 'a1139006060', 'Sorority', 545.2, -1696.1,
    [542.2, -1666.1, 543.5, -1684.1], -4, 18.4, 'south', 0x9f553c),
  house('Alpha Gamma Rho', 'ΑΓΡ', 'a464147330', 'Fraternity', 617.5, -2041.0,
    [638.3, -2026.3, 628.7, -2036.8], 53, 16.6, 'iuka', 0xae6b53),
  house('Alpha Gamma Sigma', 'ΑΓΣ', 'a464147328', 'Fraternity', 770.6, -1886.2,
    [743.9, -1891.3, 758.6, -1888.2], -102, 9.8, 'indianola', 0xa94e3d),
  house('Beta Theta Pi', 'ΒΘΠ', 'a1139006960', 'Fraternity', 737.4, -1617.6,
    [739.5, -1649.1, 738.3, -1630.4], 176, 12.4, 'fifteenth', 0xa65039),
  house('Delta Chi', 'ΔΧ', 'a1066142610', 'Fraternity', 792.8, -1611.1,
    [792.4, -1637.8, 791.1, -1618.7], 176, 14.9, 'east', 0x965145),
  house('Delta Sigma Phi', 'ΔΣΦ', 'a1139428992', 'Fraternity', 610.8, -1924.2,
    [599.6, -1942.5, 606.3, -1931.4], -149, 14.0, 'iuka', 0x99503d),
  house('Delta Tau Delta', 'ΔΤΔ', 'a652462208', 'Fraternity', 496.1, -1623.5,
    [498.8, -1657.4, 495.9, -1640.1], 177, 10.4, 'fifteenth', 0x9d523e),
  house('Delta Theta Sigma', 'ΔΘΣ', 'a1549965798', 'Fraternity', 569.9, -1447.1,
    [567.9, -1410.9, 569.2, -1434.9], -3, 12.2, 'east', 0xae644a),
  house('FarmHouse', 'FH', 'a1530048096', 'Fraternity', 720.8, -1496.5,
    [722.2, -1516.5, 721.2, -1502.5], 176, 24.0, 'east', 0xcbb58d),
  house('Phi Gamma Delta', 'ΦΓΔ', 'a464147324', 'Fraternity', 568.1, -1690.3,
    [563.3, -1664.5, 566.3, -1679.3], -4, 14.1, 'east', 0xb4745c),
  house('Phi Kappa Tau', 'ΦΚΤ', 'a1066144320', 'Fraternity', 674.5, -1619.2,
    [672.6, -1645.0, 676.2, -1630.8], 177, 11.2, 'east', 0xcbb496),
  house('Pi Kappa Alpha', 'ΠΚΑ', 'a1139011202', 'Fraternity', 808.4, -1706.3,
    [779.2, -1702.9, 795.5, -1706.2], -94, 10.9, 'indianola', 0xa34f39),
  house('Pi Lambda Phi', 'ΠΛΦ', 'a1139011980', 'Fraternity', 646.6, -1960.7,
    [633.2, -1974.3, 642.2, -1965.6], -134, 14, 'iuka', 0xa25841),
  house('Sigma Phi Epsilon', 'ΣΦΕ', 'a1054358990', 'Fraternity', 481.4, -1934.0,
    [505.3, -1919.8, 489.4, -1928.3], 62, 13.7, 'iuka', 0xb9795e),
  house('Tau Epsilon Phi', 'ΤΕΦ', 'a1139011980', 'Fraternity', 630, -1940,
    [616.0, -1955.3, 626.8, -1944.9], -134, 14, 'iuka', 0xa25841),
  house('Theta Chi', 'ΘΧ', 'a1139011984', 'Fraternity', 551.6, -1883.9,
    [533.4, -1912.9, 541.9, -1897.0], -152, 16.8, 'iuka', 0xa16951),
  house('Sigma Chi', 'ΣΧ', 'a1066143994', 'Fraternity', 953.4, -1667.4,
    [953.2, -1640, 954.1, -1655.9], -3, 16.4, 'east', 0xa16244),
  house('Sigma Alpha Epsilon', 'ΣΑΕ', 'a1139011970', 'Fraternity', 774.6, -1926.6,
    [751.5, -1930.8, 767.3, -1928.0], -100, 8.0, 'iuka', 0x934f39),
  house('Tau Kappa Epsilon', 'ΤΚΕ', 'a1139011964', 'Fraternity', 853.3, -1911.5,
    [851, -1883.6, 849.1, -1906.3], 5, 8.6, 'iuka', 0xac6c59),
  // Chapter-published locations on East 12th. https://pskosu.org/ and https://www.osutriangle.org/
  house('Phi Sigma Kappa', 'ΦΣΚ', 'a1554417214', 'Fraternity', 760.1, -1315.8,
    [753.1, -1297.0, 759.5, -1310.9], -4, 10.9, 'east', 0xa15744),
  house('Triangle', '△', 'a1549934590', 'Fraternity', 516.5, -1279.5,
    [518.3, -1300.2, 516.8, -1286.5], 174, 11.9, 'east', 0x985843),
]
