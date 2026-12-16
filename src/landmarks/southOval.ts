import { Group } from 'three'
import { facultyClub } from './southOval/faculty'
import { hagerty } from './southOval/hagerty'
import { mendenhall } from './southOval/mendenhall'
import { pageHall } from './southOval/page'

export function createSouthOval(){
  const group=new Group()
  group.name='South Oval Drive'
  group.add(facultyClub(), mendenhall(), hagerty(), pageHall())
  return group
}
