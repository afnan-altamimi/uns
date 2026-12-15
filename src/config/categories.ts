/**
 * Category system shared by the map, filters, lists and data validation.
 * Adding a category here is the only change needed for it to appear everywhere.
 */
export type GroupId = 'food' | 'coffee' | 'heritage' | 'experiences' | 'shopping' | 'essentials';

export interface Group {
  id: GroupId;
  label: { ar: string; en: string };
  color: string;
  /** Section page for this group, if any. */
  page?: string;
}

export const GROUPS: Group[] = [
  { id: 'food', label: { ar: 'مطاعم وحلويات', en: 'Food' }, color: '#B05A36', page: 'restaurants' },
  { id: 'coffee', label: { ar: 'مقاهٍ', en: 'Coffee' }, color: '#7A5230', page: 'cafes' },
  { id: 'heritage', label: { ar: 'معالم وتاريخ', en: 'Heritage' }, color: '#424C38', page: 'heritage' },
  { id: 'experiences', label: { ar: 'تجارب وطبيعة', en: 'Experiences' }, color: '#4E7F55', page: 'experiences' },
  { id: 'shopping', label: { ar: 'تسوق وهدايا', en: 'Shopping' }, color: '#8E4A5B', page: 'shopping' },
  { id: 'essentials', label: { ar: 'خدمات أساسية', en: 'Essentials' }, color: '#3E6474', page: 'around' },
];

export interface Category {
  id: string;
  group: GroupId;
  label: { ar: string; en: string };
  /** Icon key in src/config/icons.ts */
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: 'restaurant', group: 'food', label: { ar: 'مطاعم', en: 'Restaurants' }, icon: 'plate' },
  { id: 'bakery', group: 'food', label: { ar: 'مخابز', en: 'Bakeries' }, icon: 'bread' },
  { id: 'dessert', group: 'food', label: { ar: 'حلويات', en: 'Desserts' }, icon: 'sweet' },
  { id: 'cafe', group: 'coffee', label: { ar: 'مقاهٍ', en: 'Cafés' }, icon: 'cup' },
  { id: 'religious', group: 'heritage', label: { ar: 'معالم دينية', en: 'Religious landmarks' }, icon: 'dome' },
  { id: 'historical', group: 'heritage', label: { ar: 'معالم تاريخية', en: 'Historical landmarks' }, icon: 'arch' },
  { id: 'museum', group: 'heritage', label: { ar: 'متاحف', en: 'Museums' }, icon: 'museum' },
  { id: 'culture', group: 'heritage', label: { ar: 'تجارب ثقافية', en: 'Cultural experiences' }, icon: 'lantern' },
  { id: 'experience', group: 'experiences', label: { ar: 'تجارب خارجية', en: 'Outdoor experiences' }, icon: 'mountain' },
  { id: 'family', group: 'experiences', label: { ar: 'أنشطة عائلية', en: 'Family activities' }, icon: 'family' },
  { id: 'park', group: 'experiences', label: { ar: 'حدائق', en: 'Parks' }, icon: 'tree' },
  { id: 'trail', group: 'experiences', label: { ar: 'مسارات مشي', en: 'Walking trails' }, icon: 'walk' },
  { id: 'mall', group: 'shopping', label: { ar: 'مراكز تسوق', en: 'Shopping malls' }, icon: 'bag' },
  { id: 'market', group: 'shopping', label: { ar: 'أسواق تقليدية', en: 'Traditional markets' }, icon: 'basket' },
  { id: 'gifts', group: 'shopping', label: { ar: 'تمور وهدايا ومنتجات محلية', en: 'Dates, gifts & local products' }, icon: 'bag' },
  { id: 'mosque', group: 'essentials', label: { ar: 'مساجد الحي', en: 'Neighbourhood mosques' }, icon: 'dome' },
  { id: 'supermarket', group: 'essentials', label: { ar: 'سوبرماركت', en: 'Supermarkets' }, icon: 'cart' },
  { id: 'pharmacy', group: 'essentials', label: { ar: 'صيدليات', en: 'Pharmacies' }, icon: 'pill' },
  { id: 'hospital', group: 'essentials', label: { ar: 'مستشفيات', en: 'Hospitals' }, icon: 'cross' },
  { id: 'clinic', group: 'essentials', label: { ar: 'عيادات', en: 'Clinics' }, icon: 'stetho' },
  { id: 'laundry', group: 'essentials', label: { ar: 'مغاسل', en: 'Laundries' }, icon: 'laundry' },
  { id: 'atm', group: 'essentials', label: { ar: 'صرافات وبنوك', en: 'ATMs & banks' }, icon: 'atm' },
  { id: 'transport', group: 'essentials', label: { ar: 'مواصلات', en: 'Transportation' }, icon: 'bus' },
  { id: 'fuel', group: 'essentials', label: { ar: 'محطات وقود', en: 'Fuel stations' }, icon: 'fuel' },
  { id: 'visitor-services', group: 'essentials', label: { ar: 'خدمات الزوار', en: 'Visitor services' }, icon: 'info' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<string, Category>;
export const GROUP_BY_ID = Object.fromEntries(GROUPS.map((g) => [g.id, g])) as Record<GroupId, Group>;

export function categoryColor(categoryId: string): string {
  const cat = CATEGORY_BY_ID[categoryId];
  return cat ? GROUP_BY_ID[cat.group].color : '#424C38';
}
