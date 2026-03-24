/**
 * Client-side Ukrainian translations for business categories.
 *
 * The `/categories` API only returns the English `name` field (the DB has no
 * `nameUk` column). Until a migration adds localised columns, this map provides
 * Ukrainian translations keyed by the canonical English name.
 */
const UK_NAMES: Record<string, string> = {
  // Food & Beverage
  Café: "Кав'ярня",
  Restaurant: 'Ресторан',
  Bakery: 'Пекарня',
  Bar: 'Бар',
  'Food Truck': 'Фудтрак',
  Confectionery: 'Кондитерська',
  'Juice Bar': 'Джус-бар',
  Catering: 'Кейтеринг',
  // Retail & Fashion
  Boutique: 'Бутік',
  'Flower Shop': 'Квітковий магазин',
  Bookstore: 'Книгарня',
  'Gift Shop': 'Магазин подарунків',
  Jewelry: 'Ювелірний магазин',
  'Sports Store': 'Спортивний магазин',
  'Kids Store': 'Дитячий магазин',
  // Health & Wellness
  Gym: 'Спортзал',
  Yoga: 'Йога',
  Wellness: 'Велнес',
  Spa: 'Спа',
  Nutrition: 'Харчування',
  Medical: 'Медичний центр',
  'Mental Health': "Психічне здоров'я",
  // Beauty & Personal Care
  Salon: 'Салон',
  Barbershop: 'Барбершоп',
  'Nail Studio': 'Нейл-студія',
  'Tattoo Studio': 'Тату-студія',
  // Creative & Arts
  Gallery: 'Галерея',
  Photography: 'Фотографія',
  'Music Studio': 'Музична студія',
  'Dance Studio': 'Школа танців',
  'Art School': 'Художня школа',
  'Craft Workshop': 'Майстерня',
  // Tech & Services
  Tech: 'Технології',
  Coworking: 'Коворкінг',
  'Marketing Agency': 'Маркетингове агентство',
  'Design Studio': 'Дизайн-студія',
  Consulting: 'Консалтинг',
  // Education
  'Language School': 'Мовна школа',
  Tutoring: 'Репетиторство',
  'Kids Education': 'Дитяча освіта',
  // Events & Entertainment
  'Event Space': 'Майданчик для заходів',
  Entertainment: 'Розваги',
  'Travel Agency': 'Туристичне агентство',
  // Other
  'Pet Shop': 'Зоомагазин',
  'Eco Shop': 'Еко-магазин',
  'Antique Shop': 'Антикварний магазин',
  Other: 'Інше',
};

/**
 * Returns the localised category name.
 * Falls back to the English name for unknown locales or unmapped categories.
 */
export function localiseCategoryName(nameEn: string, locale: string): string {
  if (locale === 'uk') return UK_NAMES[nameEn] ?? nameEn;
  return nameEn;
}
