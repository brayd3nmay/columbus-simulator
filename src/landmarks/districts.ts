import type { City } from '../data'
import type { Lighting } from '../sky'
import { createAthletics, prepareAthletics, athleticsIds } from './athletics'
import { createMedical, prepareMedical, medicalIds } from './medical'
import { createFisher, prepareFisher, fisherIds } from './fisher'
import { addNorthTrees, createNorthHalls, northHallsIds } from './northHalls'
import { createSouthHalls, prepareSouthHalls, southHallsIds } from './southHalls'
import { createSciences, sciencesIds } from './sciences'
import { createEngineering, engineeringIds } from './engineering'
import { createArts, prepareArts, artsIds } from './arts'
import { createNightlife } from './nightlife'
import { createWestCampus, prepareWestCampus, westCampusIds } from './westCampus'
import { createInnovation, prepareInnovation, innovationIds } from './innovation'
import { createHealthCampus, prepareHealthCampus, healthCampusIds } from './healthCampus'
import { createTransit, prepareTransit, transitIds } from './transit'
import { createChurches, prepareChurches, churchesIds } from './churches'
import { createAnnex, prepareAnnex, annexIds } from './annex'
import { createConstruction, prepareConstruction, constructionIds } from './construction'
import { createRiverParks, prepareRiverParks, riverParkIds } from './riverParks'
import { createClinics, prepareClinics, clinicsIds } from './clinics'
import { createSupport, prepareSupport, supportIds } from './support'
import { createGateway, prepareGateway, gatewayIds } from './gateway'
import { createLaneCampus, prepareLaneCampus, laneCampusIds } from './laneCampus'

// Retain the survey footprint for search, minimap, heights, and navigation.
// Only the automatically extruded surface is replaced by the site model.
export const districtIds = [...southHallsIds, ...northHallsIds, ...fisherIds, ...athleticsIds, ...medicalIds, ...sciencesIds, ...engineeringIds, ...artsIds, ...westCampusIds, ...innovationIds, ...healthCampusIds, ...transitIds, ...churchesIds, ...annexIds, ...constructionIds, ...riverParkIds, ...clinicsIds, ...supportIds, ...gatewayIds, ...laneCampusIds, 'a80955214', 'a80955216']

export function prepareDistricts(city: City) {
  prepareFisher(city)
  prepareMedical(city)
  prepareAthletics(city)
  prepareArts(city)
  prepareWestCampus(city)
  prepareInnovation(city)
  prepareHealthCampus(city)
  prepareTransit(city)
  prepareChurches(city)
  prepareAnnex(city)
  prepareConstruction(city)
  prepareRiverParks(city)
  prepareClinics(city)
  prepareSupport(city)
  prepareGateway(city)
  prepareLaneCampus(city)
  addNorthTrees(city.trees)
  prepareSouthHalls(city)
}

export function createDistricts(city: City, uniforms: Lighting) {
  return [createSouthHalls(city), createNorthHalls(city), createFisher(city), createAthletics(city), createMedical(city,uniforms), createSciences(city), createEngineering(city), createArts(city), createNightlife(city), createWestCampus(city),createInnovation(city,uniforms),createHealthCampus(city),createTransit(city,uniforms),createChurches(city,uniforms),createAnnex(city),createConstruction(city,uniforms),createRiverParks(city,uniforms),createClinics(city,uniforms),createSupport(city),createGateway(city,uniforms),createLaneCampus(city)]
}
