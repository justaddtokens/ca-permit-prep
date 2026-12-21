export const TOPICS = [
  {
    id: 'provisional',
    name: 'Provisional Permit & Teen Rules',
    shortName: 'Teen Rules',
    description: 'Under-18 permit requirements, 12-month curfew & passenger rules, cell phone ban, and zero-tolerance laws.',
    accent: '#7c3aed',
  },
  {
    id: 'signs',
    name: 'Traffic Signs, Signals & Markings',
    shortName: 'Signs & Signals',
    description: 'Sign shapes & colors, traffic lights, flashing signals, lane lines, crosswalks, and pavement markings.',
    accent: '#d97706',
  },
  {
    id: 'right_of_way',
    name: 'Right-of-Way & Intersections',
    shortName: 'Right-of-Way',
    description: '4-way stops, uncontrolled intersections, roundabouts, pedestrians, funeral processions, and merging.',
    accent: '#0284c7',
  },
  {
    id: 'lanes_turns',
    name: 'Lanes, Turns & Passing',
    shortName: 'Lanes & Turns',
    description: 'Left/right turns, U-turns, center left-turn lanes, carpool/HOV lanes, bike lanes, and legal passing.',
    accent: '#059669',
  },
  {
    id: 'speed_parking',
    name: 'Speed Limits, Parking & Curbs',
    shortName: 'Speed & Parking',
    description: 'Basic Speed Law, prima facie limits, curb colors, hill parking, 20-ft daylighting, and no-parking zones.',
    accent: '#2563eb',
  },
  {
    id: 'safe_driving',
    name: 'Safe Driving & Emergencies',
    shortName: 'Safe Driving',
    description: 'Following distance, scanning, blind spots, headlights, skids, hydroplaning, collisions, and SR-1 reporting.',
    accent: '#0d9488',
  },
  {
    id: 'sharing_road',
    name: 'Sharing the Road',
    shortName: 'Sharing Road',
    description: 'Bicycles (3-ft / lane change), pedestrians, school buses, large trucks, motorcycles, light rail, and Move Over law.',
    accent: '#ea580c',
  },
  {
    id: 'dui_laws',
    name: 'Alcohol, Drugs & Penalties',
    shortName: 'DUI & Laws',
    description: 'BAC limits, implied consent, cannabis & medications, seat belts, child seats, and negligent operator points.',
    accent: '#dc2626',
  },
];

export const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
