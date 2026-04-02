// MSHSL (Minnesota State High School League) Compliance Rules
// These are static rules that don't require a database

import { EligibilityRule } from '@/types';

export const mshslComplianceRules: EligibilityRule[] = [
  {
    id: 'acad-1',
    name: 'Academic Standing',
    category: 'academic',
    description: 'Students must be enrolled in at least 25 credits and passing all classes. A failing grade makes student ineligible for next 15 school days.',
    mshslReference: 'Article I, Section 4',
    active: true,
  },
  {
    id: 'acad-2',
    name: 'Credit Requirements',
    category: 'academic',
    description: 'Must be enrolled in minimum 25 credit hours. 8th grade students must pass all subjects to participate.',
    mshslReference: 'Article I, Section 3',
    active: true,
  },
  {
    id: 'attend-1',
    name: 'Attendance Requirements',
    category: 'attendance',
    description: 'Student must be in attendance the entire school day to participate in activities (unless pre-arranged absence approved by AD).',
    mshslReference: 'Article II, Section 1',
    active: true,
  },
  {
    id: 'age-1',
    name: 'Age Requirement',
    category: 'age',
    description: 'Student must not have reached 20th birthday before the start of the season. Age calculated from September 1.',
    mshslReference: 'Article I, Section 1',
    active: true,
  },
  {
    id: 'age-2',
    name: '8th Grade Age',
    category: 'age',
    description: '8th grade students must not have reached 16th birthday before September 1 of current school year.',
    mshslReference: 'Article I, Section 1',
    active: true,
  },
  {
    id: 'transfer-1',
    name: 'Transfer Rules',
    category: 'transfer',
    description: 'Transfer students must complete 15 school days at new school before eligibility begins (unless hardship exception approved).',
    mshslReference: 'Article III',
    active: true,
  },
  {
    id: 'transfer-2',
    name: 'Foreign Exchange',
    category: 'transfer',
    description: 'Foreign exchange students eligible immediately if approved through proper channels. Must have F-1 visa.',
    mshslReference: 'Article III, Section 8',
    active: true,
  },
  {
    id: 'phys-1',
    name: 'Physical Examination',
    category: 'physical',
    description: 'Annual physical examination required. Valid for 3 calendar years from date of exam. Must be dated after April 1 for fall sports.',
    mshslReference: 'Article V, Section 1',
    active: true,
  },
  {
    id: 'phys-2',
    name: 'Concussion Protocol',
    category: 'physical',
    description: 'Must have signed concussion awareness form on file. Return-to-play protocol required after concussion.',
    mshslReference: 'Article V, Section 3',
    active: true,
  },
  {
    id: 'other-1',
    name: 'Amateur Status',
    category: 'other',
    description: 'Student cannot receive compensation or have a professional contract. Cannot accept reimbursement for travel.',
    mshslReference: 'Article IV',
    active: true,
  },
  {
    id: 'other-2',
    name: 'Multiple Sports',
    category: 'other',
    description: 'Student may participate in multiple sports same season with coaches agreement. Must not quit one sport to join another mid-season.',
    mshslReference: 'Article VI',
    active: true,
  },
  {
    id: 'other-3',
    name: 'Playing Up',
    category: 'other',
    description: 'Students may not participate above grade level. 9th grader cannot play on varsity unless hardship approved by MSHSL.',
    mshslReference: 'Article I, Section 2',
    active: true,
  },
  {
    id: 'other-4',
    name: 'Name/Image/ Likeness',
    category: 'other',
    description: 'Student may monetize NIL but cannot use school name, logo, or facilities. Must not violate team rules.',
    mshslReference: 'Article IV-A',
    active: true,
  },
];

export const getRuleCategory = (category: string): string => {
  const categories: Record<string, string> = {
    academic: 'Academic Requirements',
    attendance: 'Attendance',
    age: 'Age & Grade Level',
    transfer: 'Transfer & Enrollment',
    physical: 'Physical & Health',
    other: 'Other MSHSL Rules',
  };
  return categories[category] || category;
};

export const sportsSeasons = ['fall', 'winter', 'spring', 'summer'] as const;
export type Season = typeof sportsSeasons[number];
