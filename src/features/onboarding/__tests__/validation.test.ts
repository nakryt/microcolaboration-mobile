import {
  Step1Schema,
  Step2Schema,
  Step3Schema,
  Step4Schema,
  Step5Schema,
  Step6Schema,
  Step7Schema,
} from '../utils/validation';

describe('Step1Schema', () => {
  it('passes with valid name', () => {
    const result = Step1Schema.safeParse({ name: 'My Business' });
    expect(result.success).toBe(true);
  });

  it('passes with name, description, and categoryId', () => {
    const result = Step1Schema.safeParse({
      name: 'My Business',
      description: 'A great business',
      categoryId: 'cat-1',
    });
    expect(result.success).toBe(true);
  });

  it('fails on empty name', () => {
    const result = Step1Schema.safeParse({ name: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('name');
    }
  });

  it('fails when name exceeds 200 chars', () => {
    const result = Step1Schema.safeParse({ name: 'a'.repeat(201) });
    expect(result.success).toBe(false);
  });

  it('fails when description exceeds 2000 chars', () => {
    const result = Step1Schema.safeParse({ name: 'OK', description: 'a'.repeat(2001) });
    expect(result.success).toBe(false);
  });

  it('passes when description is exactly 2000 chars', () => {
    const result = Step1Schema.safeParse({ name: 'OK', description: 'a'.repeat(2000) });
    expect(result.success).toBe(true);
  });

  it('passes without optional fields', () => {
    const result = Step1Schema.safeParse({ name: 'Business' });
    expect(result.success).toBe(true);
  });
});

describe('Step2Schema', () => {
  const valid = {
    location: 'вул. Хрещатик, 1',
    city: 'Київ',
    latitude: 50.45,
    longitude: 30.52,
  };

  it('passes with valid data', () => {
    expect(Step2Schema.safeParse(valid).success).toBe(true);
  });

  it('fails on missing location', () => {
    const result = Step2Schema.safeParse({ ...valid, location: '' });
    expect(result.success).toBe(false);
  });

  it('fails on missing city', () => {
    const result = Step2Schema.safeParse({ ...valid, city: '' });
    expect(result.success).toBe(false);
  });

  it('fails when latitude is missing', () => {
    const { latitude: _lat, ...rest } = valid;
    const result = Step2Schema.safeParse(rest);
    expect(result.success).toBe(false);
  });
});

describe('Step3Schema', () => {
  it('passes with empty object (all optional)', () => {
    expect(Step3Schema.safeParse({}).success).toBe(true);
  });

  it('passes with valid priceRange', () => {
    expect(Step3Schema.safeParse({ priceRange: 'mid' }).success).toBe(true);
  });

  it('fails with invalid priceRange', () => {
    expect(Step3Schema.safeParse({ priceRange: 'ultra' }).success).toBe(false);
  });

  it('passes with valid audienceSize', () => {
    expect(Step3Schema.safeParse({ audienceSize: 'micro' }).success).toBe(true);
  });

  it('fails with invalid audienceSize', () => {
    expect(Step3Schema.safeParse({ audienceSize: 'huge' }).success).toBe(false);
  });

  it('fails when averageCheckCents is negative', () => {
    expect(Step3Schema.safeParse({ averageCheckCents: -1 }).success).toBe(false);
  });

  it('passes with zero averageCheckCents', () => {
    expect(Step3Schema.safeParse({ averageCheckCents: 0 }).success).toBe(true);
  });
});

describe('Step4Schema', () => {
  it('passes with empty object', () => {
    expect(Step4Schema.safeParse({}).success).toBe(true);
  });

  it('passes with valid instagram handle (with @)', () => {
    expect(Step4Schema.safeParse({ instagramHandle: '@my_shop' }).success).toBe(true);
  });

  it('passes with valid instagram handle (without @)', () => {
    expect(Step4Schema.safeParse({ instagramHandle: 'my_shop' }).success).toBe(true);
  });

  it('fails with invalid instagram handle (spaces)', () => {
    expect(Step4Schema.safeParse({ instagramHandle: 'my shop' }).success).toBe(false);
  });

  it('fails with handle over 30 chars', () => {
    expect(Step4Schema.safeParse({ instagramHandle: 'a'.repeat(32) }).success).toBe(false);
  });

  it('passes with empty instagram handle', () => {
    expect(Step4Schema.safeParse({ instagramHandle: '' }).success).toBe(true);
  });

  it('passes with valid website URL', () => {
    expect(Step4Schema.safeParse({ website: 'https://example.com' }).success).toBe(true);
  });

  it('fails with invalid website URL', () => {
    expect(Step4Schema.safeParse({ website: 'not-a-url' }).success).toBe(false);
  });

  it('passes with empty website', () => {
    expect(Step4Schema.safeParse({ website: '' }).success).toBe(true);
  });
});

describe('Step5Schema', () => {
  it('passes with at least one audienceTypeId', () => {
    expect(Step5Schema.safeParse({ audienceTypeIds: ['id-1'] }).success).toBe(true);
  });

  it('fails with empty array', () => {
    const result = Step5Schema.safeParse({ audienceTypeIds: [] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Оберіть хоча б один тип аудиторії');
    }
  });

  it('passes with multiple ids', () => {
    expect(Step5Schema.safeParse({ audienceTypeIds: ['id-1', 'id-2', 'id-3'] }).success).toBe(true);
  });
});

describe('Step6Schema', () => {
  const validResource = { resourceTypeId: 'rt-1' };

  it('passes with at least one resource', () => {
    expect(
      Step6Schema.safeParse({
        resourceTypeIds: ['rt-1'],
        resources: [validResource],
      }).success,
    ).toBe(true);
  });

  it('fails with empty resourceTypeIds', () => {
    const result = Step6Schema.safeParse({ resourceTypeIds: [], resources: [] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Оберіть хоча б один ресурс');
    }
  });

  it('passes with full resource details', () => {
    expect(
      Step6Schema.safeParse({
        resourceTypeIds: ['rt-1'],
        resources: [
          {
            resourceTypeId: 'rt-1',
            title: 'My Resource',
            description: 'Description here',
            quantity: 5,
            unit: 'шт',
          },
        ],
      }).success,
    ).toBe(true);
  });
});

describe('Step7Schema', () => {
  it('passes with no placeId (optional)', () => {
    expect(Step7Schema.safeParse({}).success).toBe(true);
  });

  it('passes with a placeId', () => {
    expect(Step7Schema.safeParse({ placeId: 'ChIJN1t_tDeuEmsRUsoyG83frY4' }).success).toBe(true);
  });
});
