import { defineConfig } from 'vite'

// District geometry is loaded together, but separate hashes keep an edit
// to one block from invalidating the renderer and every other district.
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name:'three-core', test:/node_modules\/three\/build\/three\.core\.js/, priority:3 },
            { name:'webgl', test:/node_modules\/three\/build\//, priority:2 },
            { name:'world', test:/src\/(data|directory|elevation|navigation|sky|field)\.ts$/, priority:1 },
            { name:'architecture', test:/landmarks\/(stadium\/(geometry|artwork)|greek\/foundation|oval\/masonry|northCampus\/structure|fisher\/components|downtown\/facades)\.ts$/, priority:1 },
            { name:'downtown', test:/landmarks\/(downtown|arena|bridges|market|riverParks|transit|cap)/ },
            { name:'university-district', test:/landmarks\/(greek|nightlife|campusShops|highStreet|gateway|churches)/ },
            { name:'campus', test:/landmarks\/(oval|northOval|southOval|plaza|union|arts|sciences|southHalls|wexner)/ },
            { name:'north-campus', test:/landmarks\/(northCampus|northHalls|engineering|fisher|athletics|laneCampus|towers|rpac)/ },
            { name:'west-campus', test:/landmarks\/(westCampus|innovation|medical|healthCampus|clinics|construction|annex|support)/ },
            { name:'stadium', test:/landmarks\/stadium/ },
          ],
        },
      },
    },
  },
})
