// ---------------------------------------------------------------------------
// sdgs.js
//
// Single source of truth for the 17 Sustainable Development Goals and for
// the Missions fields that hold a mission's goals.
// Used by the mission editor and catalog (MISSION_SDG_FIELDS) and the
// profile schema (SDGs multi-select).
// ---------------------------------------------------------------------------

// Missions list fields holding up to three goals, in display order.
// SharePoint encodes internal names that look like spreadsheet cell
// references (SDG1 becomes _x0053_DG1), so these names carry no digits.
export const MISSION_SDG_FIELDS = ['SDGPrimary', 'SDGSecondary', 'SDGTertiary'];

/**
 * The goals set on a mission, in field order, blanks skipped.
 * @param {object} mission - Missions list item.
 * @returns {string[]}
 */
export function missionSdgs(mission) {
  return MISSION_SDG_FIELDS
    .map((field) => String(mission?.[field] ?? '').trim())
    .filter(Boolean);
}

export const SDG_GOALS = [
  'No Poverty',
  'Zero Hunger',
  'Good Health and Well-being',
  'Quality Education',
  'Gender Equality',
  'Clean Water and Sanitation',
  'Affordable and Clean Energy',
  'Decent Work and Economic Growth',
  'Industry, Innovation and Infrastructure',
  'Reduced Inequalities',
  'Sustainable Cities and Communities',
  'Responsible Consumption and Production',
  'Climate Action',
  'Life Below Water',
  'Life on Land',
  'Peace, Justice and Strong Institutions',
  'Partnerships for the Goals',
];
