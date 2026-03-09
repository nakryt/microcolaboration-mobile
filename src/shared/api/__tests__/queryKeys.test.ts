import { queryKeys } from '../queryKeys';

describe('queryKeys', () => {
  describe('return arrays', () => {
    it('auth.profile returns an array', () => {
      expect(Array.isArray(queryKeys.auth.profile())).toBe(true);
    });

    it('business.myProfile returns an array', () => {
      expect(Array.isArray(queryKeys.business.myProfile())).toBe(true);
    });

    it('business.byId returns an array', () => {
      expect(Array.isArray(queryKeys.business.byId('123'))).toBe(true);
    });

    it('discover.candidates returns an array', () => {
      expect(Array.isArray(queryKeys.discover.candidates())).toBe(true);
    });

    it('matches.list returns an array', () => {
      expect(Array.isArray(queryKeys.matches.list())).toBe(true);
    });

    it('matches.detail returns an array', () => {
      expect(Array.isArray(queryKeys.matches.detail('abc'))).toBe(true);
    });

    it('matches.collabTemplates returns an array', () => {
      expect(Array.isArray(queryKeys.matches.collabTemplates())).toBe(true);
    });

    it('chat.rooms returns an array', () => {
      expect(Array.isArray(queryKeys.chat.rooms())).toBe(true);
    });

    it('chat.messages returns an array', () => {
      expect(Array.isArray(queryKeys.chat.messages('room-1'))).toBe(true);
    });

    it('collaborations.list returns an array', () => {
      expect(Array.isArray(queryKeys.collaborations.list())).toBe(true);
    });

    it('collaborations.detail returns an array', () => {
      expect(Array.isArray(queryKeys.collaborations.detail('col-1'))).toBe(true);
    });

    it('vouchers.issued returns an array', () => {
      expect(Array.isArray(queryKeys.vouchers.issued())).toBe(true);
    });

    it('vouchers.detail returns an array', () => {
      expect(Array.isArray(queryKeys.vouchers.detail('v-1'))).toBe(true);
    });

    it('analytics.dashboard returns an array', () => {
      expect(Array.isArray(queryKeys.analytics.dashboard(30))).toBe(true);
    });

    it('notifications.list returns an array', () => {
      expect(Array.isArray(queryKeys.notifications.list())).toBe(true);
    });

    it('dashboard.summary returns an array', () => {
      expect(Array.isArray(queryKeys.dashboard.summary())).toBe(true);
    });

    it('business.categories returns an array', () => {
      expect(Array.isArray(queryKeys.business.categories())).toBe(true);
    });

    it('business.audienceTypes returns an array', () => {
      expect(Array.isArray(queryKeys.business.audienceTypes())).toBe(true);
    });

    it('business.resourceTypes returns an array', () => {
      expect(Array.isArray(queryKeys.business.resourceTypes())).toBe(true);
    });
  });

  describe('domain uniqueness — no collisions between domains', () => {
    const rootKeys = [
      queryKeys.auth.profile()[0],
      queryKeys.business.myProfile()[0],
      queryKeys.discover.candidates()[0],
      queryKeys.matches.list()[0],
      queryKeys.chat.rooms()[0],
      queryKeys.collaborations.list()[0],
      queryKeys.vouchers.all()[0],
      queryKeys.analytics.dashboard(30)[0],
      queryKeys.notifications.list()[0],
      queryKeys.dashboard.summary()[0],
    ];

    it('all domain root segments are unique', () => {
      const unique = new Set(rootKeys);
      expect(unique.size).toBe(rootKeys.length);
    });
  });

  describe('parameterized keys include the parameter value', () => {
    it('business.byId includes the id', () => {
      const key = queryKeys.business.byId('biz-42');
      expect(key).toContain('biz-42');
    });

    it('matches.detail includes the partnerId', () => {
      const key = queryKeys.matches.detail('partner-99');
      expect(key).toContain('partner-99');
    });

    it('chat.messages includes the roomId', () => {
      const key = queryKeys.chat.messages('room-abc');
      expect(key).toContain('room-abc');
    });

    it('collaborations.detail includes the id', () => {
      const key = queryKeys.collaborations.detail('col-xyz');
      expect(key).toContain('col-xyz');
    });

    it('vouchers.detail includes the id', () => {
      const key = queryKeys.vouchers.detail('v-007');
      expect(key).toContain('v-007');
    });

    it('analytics.dashboard includes the days', () => {
      const key = queryKeys.analytics.dashboard(90);
      expect(key).toContain(90);
    });
  });

  describe('different parameter values produce different keys', () => {
    it('matches.detail("abc") !== matches.detail("xyz")', () => {
      const keyA = queryKeys.matches.detail('abc');
      const keyB = queryKeys.matches.detail('xyz');
      expect(keyA).not.toEqual(keyB);
      expect(JSON.stringify(keyA)).not.toBe(JSON.stringify(keyB));
    });

    it('business.byId("a") !== business.byId("b")', () => {
      const keyA = queryKeys.business.byId('a');
      const keyB = queryKeys.business.byId('b');
      expect(keyA).not.toEqual(keyB);
    });

    it('chat.messages("room-1") !== chat.messages("room-2")', () => {
      const keyA = queryKeys.chat.messages('room-1');
      const keyB = queryKeys.chat.messages('room-2');
      expect(keyA).not.toEqual(keyB);
    });

    it('analytics.dashboard(30) !== analytics.dashboard(90)', () => {
      const keyA = queryKeys.analytics.dashboard(30);
      const keyB = queryKeys.analytics.dashboard(90);
      expect(keyA).not.toEqual(keyB);
    });

    it('collaborations.detail("c1") !== collaborations.detail("c2")', () => {
      const keyA = queryKeys.collaborations.detail('c1');
      const keyB = queryKeys.collaborations.detail('c2');
      expect(keyA).not.toEqual(keyB);
    });

    it('vouchers.detail("v1") !== vouchers.detail("v2")', () => {
      const keyA = queryKeys.vouchers.detail('v1');
      const keyB = queryKeys.vouchers.detail('v2');
      expect(keyA).not.toEqual(keyB);
    });
  });

  describe('all() / root scoping keys are prefixes of nested keys', () => {
    it('business.all() is a prefix of business.myProfile()', () => {
      const all = queryKeys.business.all();
      const myProfile = queryKeys.business.myProfile();
      expect(myProfile.slice(0, all.length)).toEqual(all);
    });

    it('matches.all() is a prefix of matches.list()', () => {
      const all = queryKeys.matches.all();
      const list = queryKeys.matches.list();
      expect(list.slice(0, all.length)).toEqual(all);
    });

    it('chat.all() is a prefix of chat.rooms()', () => {
      const all = queryKeys.chat.all();
      const rooms = queryKeys.chat.rooms();
      expect(rooms.slice(0, all.length)).toEqual(all);
    });

    it('collaborations.all() is a prefix of collaborations.list()', () => {
      const all = queryKeys.collaborations.all();
      const list = queryKeys.collaborations.list();
      expect(list.slice(0, all.length)).toEqual(all);
    });

    it('vouchers.all() is a prefix of vouchers.issued()', () => {
      const all = queryKeys.vouchers.all();
      const issued = queryKeys.vouchers.issued();
      expect(issued.slice(0, all.length)).toEqual(all);
    });

    it('analytics.all() is a prefix of analytics.dashboard()', () => {
      const all = queryKeys.analytics.all();
      const dashboard = queryKeys.analytics.dashboard(30);
      expect(dashboard.slice(0, all.length)).toEqual(all);
    });

    it('notifications.all() is a prefix of notifications.list()', () => {
      const all = queryKeys.notifications.all();
      const list = queryKeys.notifications.list();
      expect(list.slice(0, all.length)).toEqual(all);
    });
  });

  describe('snapshot — key shapes catch accidental renames', () => {
    it('matches snapshot', () => {
      expect({
        'auth.profile': queryKeys.auth.profile(),
        'business.myProfile': queryKeys.business.myProfile(),
        'business.byId': queryKeys.business.byId('id-1'),
        'business.categories': queryKeys.business.categories(),
        'business.audienceTypes': queryKeys.business.audienceTypes(),
        'business.resourceTypes': queryKeys.business.resourceTypes(),
        'discover.candidates': queryKeys.discover.candidates(),
        'matches.list': queryKeys.matches.list(),
        'matches.detail': queryKeys.matches.detail('partner-1'),
        'matches.collabTemplates': queryKeys.matches.collabTemplates(),
        'chat.rooms': queryKeys.chat.rooms(),
        'chat.messages': queryKeys.chat.messages('room-1'),
        'collaborations.list': queryKeys.collaborations.list(),
        'collaborations.detail': queryKeys.collaborations.detail('col-1'),
        'vouchers.issued': queryKeys.vouchers.issued(),
        'vouchers.redeemable': queryKeys.vouchers.redeemable(),
        'vouchers.detail': queryKeys.vouchers.detail('v-1'),
        'vouchers.stats': queryKeys.vouchers.stats('col-1'),
        'analytics.dashboard': queryKeys.analytics.dashboard(30),
        'notifications.list': queryKeys.notifications.list(),
        'dashboard.summary': queryKeys.dashboard.summary(),
        'qr.landing': queryKeys.qr.landing('code-1'),
        'qr.scanResult': queryKeys.qr.scanResult('code-1'),
      }).toMatchSnapshot();
    });
  });

  describe('collision safety — reserved ids do not collide with static keys', () => {
    it("business.byId('me') does not equal business.myProfile()", () => {
      expect(queryKeys.business.byId('me')).not.toEqual(queryKeys.business.myProfile());
    });

    it("business.byId('categories') does not equal business.categories()", () => {
      expect(queryKeys.business.byId('categories')).not.toEqual(queryKeys.business.categories());
    });

    it("collaborations.detail('list') does not equal collaborations.list()", () => {
      const detail = queryKeys.collaborations.detail('list');
      const list = queryKeys.collaborations.list();
      expect(JSON.stringify(detail)).not.toBe(JSON.stringify(list));
    });

    it("vouchers.detail('issued') does not equal vouchers.issued()", () => {
      const detail = queryKeys.vouchers.detail('issued');
      const issued = queryKeys.vouchers.issued();
      expect(JSON.stringify(detail)).not.toBe(JSON.stringify(issued));
    });
  });
});
