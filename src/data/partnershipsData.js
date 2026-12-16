/**
 * بيانات منظومة الشراكات والعلاقات المؤسسية — تُقرأ من public/data/partnerships.json
 * ليتمكن الداش بورد الموحد من تعديلها وإضافة شركاء وشركات مباشرة.
 */
import partnershipsJson from '../../public/data/partnerships.json';

export const PARTNERSHIP_VISION = partnershipsJson.vision;
export const PARTNERSHIP_GOALS = partnershipsJson.goals || [];
export const PARTNERSHIP_TRACKS = partnershipsJson.tracks || [];
export const COOPERATION_LEVELS = partnershipsJson.cooperationLevels || [];
export const PARTNERSHIP_LIFECYCLE = partnershipsJson.lifecycle || [];
export const OPERATIONAL_PRINCIPLES = partnershipsJson.operationalPrinciples || [];
export const PARTNER_ENTITY_TYPES = partnershipsJson.entityTypes || [];
export const APPROVED_PARTNERS = partnershipsJson.partners || [];
