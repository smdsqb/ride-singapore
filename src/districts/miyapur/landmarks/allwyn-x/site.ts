// Outlines in world metres, corners anticlockwise seen from above. Where each comes from: docs/research/landmarks/allwyn-x.json.
import type { Point } from './kit.ts'
export const CORNER: Point = [-1063, 131], WEST: Point = [-1196, 146], ROAD: Point = [-1040, 226], EAST: Point = [-756, 62], SLAB: Point = [-945, 148]

// South-east corner, along NH 65
export const store: Point[] = [[-1091.3, 139.2], [-1069.4, 135], [-1072.6, 118.5], [-1094.5, 122.7]] // OSM way 355895054
export const shop: Point[] = [[-1068.5, 134.5], [-1045.2, 131], [-1048.7, 112.9], [-1071.4, 115.9]] // not on the map, solved from four pictures
export const hall: Point[] = [[-1030, 107.8], [-1048.1, 111.1], [-1040.8, 150.8], [-1022.7, 147.5]] // OSM way 355895008
export const red: Point[] = [[-1007.6, 105.6], [-1029.2, 109.4], [-1026.3, 124.9], [-1007.4, 121.6]] // solved
export const yard: Point[] = [[-1022.9, 139.8], [-1009.3, 137.2], [-1007.7, 122.2], [-1025.6, 125.3]] // southern part of OSM way 355895217
export const turret: Point[] = [[-1022.2, 147.2], [-1018.7, 146.6], [-1019.3, 143], [-1022.8, 143.6]]
export const pale: Point[] = [[-1063.9, 153.8], [-1044.2, 150.2], [-1046.8, 136], [-1066.5, 139.7]] // OSM way 355894829
export const back: Point[] = [[-1072, 157.1], [-1074.6, 137.9], [-1093.2, 140.4], [-1092.5, 145.9], [-1099.3, 146.8], [-1091.1, 159.3]] // OSM way 355895235
export const tip: Point[] = [[-1112.1, 117.9], [-1110.1, 131.6], [-1102.9, 130.5], [-1101.3, 141.6], [-1093.8, 140.5], [-1097.4, 115.8]] // OSM way 355895225
export const lean: Point[] = [[-1111.9, 119], [-1118.4, 121.2], [-1112.3, 129.4], [-1110.5, 129]]

// South-west side
export const madhura: Point[] = [[-1200.7, 136.6], [-1224.3, 138.3], [-1223.2, 152.6], [-1214, 152], [-1213.5, 158.6], [-1198.3, 157.5]] // Overture 934523371b, front line and depth solved
export const clinic: Point[] = [[-1178, 134.9], [-1190.6, 136.3], [-1188.4, 159.5], [-1187, 170.3], [-1171.4, 168.6], [-1174.8, 157.9]] // Overture 1afae0ce13 and 8102eec535
export const mayura: Point[] = [[-1235.3, 148.5], [-1253.6, 146.5], [-1255.2, 159.6], [-1244.8, 160.8], [-1244.3, 156.4], [-1236.1, 155.5]] // Overture e65fb4d69d and e98713b570
export const bank: Point[] = [[-1154, 168.3], [-1138, 165.6], [-1140.7, 149.4], [-1157, 152.2]] // OSM way 355869827, moved: see the facts
export const stairs: Point[] = [[-1138.6, 162.4], [-1132.8, 161.4], [-1133.9, 155], [-1139.7, 156]]
export const shed: Point[] = [[-1144.4, 147.4], [-1144.9, 143.4], [-1160.6, 146], [-1160.1, 149.9]]
export const kiosk: Point[] = [[-1168.4, 128.3], [-1168.6, 124.5], [-1175.4, 125.4], [-1175.5, 130]]
/** The blue fence round the open plot, from its east end along the kerb to the kiosk. */
export const hoarding: Point[] = [[-1138.9, 142.6], [-1145.8, 136], [-1148.5, 133.9], [-1151.6, 131.5], [-1154.7, 129.1], [-1158.3, 126.4], [-1161.9, 123.9], [-1165.2, 125], [-1168.4, 126.6]] // set back up to 3 m from where the pictures show it: the mapped slip road runs there

// Gachibowli-Miyapur Road
export const wide: Point[] = [[-1090.9, 210], [-1103.1, 196.8], [-1119.3, 211.4], [-1107, 224.6]] // not on the map, solved from four pictures
export const frame: Point[] = [[-1046.5, 252.5], [-1069.5, 238], [-1075.7, 254.2], [-1053, 269]]
export const flats: Point[] = [[-976.3, 257.1], [-967.3, 247.9], [-970.1, 245.2], [-961.4, 236.3], [-963.1, 234.8], [-955.6, 227.1], [-958.2, 224.6], [-949.8, 216], [-955.9, 210.1], [-960.8, 215], [-969.9, 206.2], [-976.4, 212.9], [-983.3, 206.3], [-988.2, 211.3], [-995.3, 204.4], [-1005.3, 214.7], [-997.2, 222.7], [-1004.3, 230]] // OSM way 355894773
export const pink: Point[] = [[-1014.3, 194.6], [-1024.1, 185.3], [-1040.1, 202], [-1030.4, 211.2]] // OSM way 355894843

// East on NH 65
export const mall: Point[] = [[-707, 33.2], [-761.4, 45.8], [-754.5, 78.6], [-698.8, 64.5]] // OSM way 740696767, moved: see the facts
export const hotel: Point[] = [[-792, 52.2], [-811.6, 56], [-803.7, 86.2], [-784.1, 82.4]] // not on the map
export const slab: Point[] = [[-917, 99.5], [-943, 99.5], [-946.8, 196.5], [-920.8, 196.5]] // OSM ways 1597611048 to 052, length from two pictures
export const canopy: Point[] = [[-975, 99], [-989, 98.4], [-989.4, 124], [-975.5, 124.6]] // petrol station, solved from two pictures
