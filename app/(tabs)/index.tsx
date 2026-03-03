import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BrandColors } from '@/constants/theme';
import React from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const STATS = [
  { value: '2,400+', label: 'Businesses\non platform', color: BrandColors.primary },
  { value: '1,800+', label: 'Successful\nmatches', color: BrandColors.secondary },
  { value: '340+', label: 'Active\ncampaigns', color: BrandColors.accent },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    icon: 'location-outline' as const,
    title: 'Register your business',
    description:
      'Create your business profile in minutes. Add your location, category, and target audience.',
    color: BrandColors.primary,
  },
  {
    icon: 'layers-outline' as const,
    title: 'Swipe partners',
    description:
      'Browse local businesses that match your profile. Swipe right to express interest in collaborating.',
    color: BrandColors.secondary,
  },
  {
    icon: 'rocket-outline' as const,
    title: 'Launch campaigns',
    description:
      'Once matched, co-create campaigns together. Track performance and grow your audience.',
    color: BrandColors.accent,
  },
] as const;

const COLLAB_TYPES = [
  {
    icon: 'repeat-outline' as const,
    title: 'Cross-Promo',
    description: 'Promote each other to your audiences',
    color: BrandColors.primary,
  },
  {
    icon: 'gift-outline' as const,
    title: 'Bundle Deal',
    description: 'Package your products together',
    color: BrandColors.secondary,
  },
  {
    icon: 'calendar-outline' as const,
    title: 'Joint Event',
    description: 'Host events that attract both audiences',
    color: BrandColors.accent,
  },
  {
    icon: 'camera-outline' as const,
    title: 'Content Collab',
    description: 'Create content together for social media',
    color: BrandColors.pink,
  },
  {
    icon: 'share-social-outline' as const,
    title: 'Referral Program',
    description: 'Refer customers to each other',
    color: BrandColors.blue,
  },
  {
    icon: 'business-outline' as const,
    title: 'Space Sharing',
    description: 'Share physical space for mutual benefit',
    color: BrandColors.primary,
  },
] as const;

const TESTIMONIALS = [
  {
    quote:
      'MicroCollab connected us with a local coffee shop next door. We now share customers and both saw 30% revenue growth in just two months.',
    author: 'Oksana Tkachenko',
    role: "Owner of yoga studio 'Balance'",
  },
  {
    quote:
      'Finding collab partners used to take weeks. Now we match in minutes and launch campaigns the same week. Incredible platform.',
    author: 'Mykola Bondarenko',
    role: "Founder of bakery 'Zlaky'",
  },
  {
    quote:
      'We partnered with a nearby gym for a grooming + fitness bundle. Both businesses gained new loyal customers. Highly recommend.',
    author: 'Dmytro Savchenko',
    role: "Co-owner of barbershop 'Cut & Go'",
  },
] as const;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SectionLabel({ text }: { text: string }) {
  return <Text style={styles.sectionLabel}>{text}</Text>;
}

function SectionHeading({ text, isDark }: { text: string; isDark: boolean }) {
  return <Text style={[styles.sectionHeading, isDark ? styles.textLight : styles.textDark]}>{text}</Text>;
}

function StatCard({ value, label, color, isDark }: { value: string; label: string; color: string; isDark: boolean }) {
  return (
    <View style={[styles.statCard, isDark ? styles.cardDark : styles.cardLight]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, isDark ? styles.mutedLight : styles.mutedDark]}>{label}</Text>
    </View>
  );
}

function StepCard({
  step,
  icon,
  title,
  description,
  color,
  isDark,
}: {
  step: number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  color: string;
  isDark: boolean;
}) {
  return (
    <View style={[styles.stepCard, isDark ? styles.cardDark : styles.cardLight]}>
      <View style={styles.stepHeader}>
        <View style={[styles.stepIconCircle, { backgroundColor: color + '22' }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={[styles.stepBadge, { backgroundColor: color }]}>
          <Text style={styles.stepBadgeText}>{step}</Text>
        </View>
      </View>
      <Text style={[styles.stepTitle, isDark ? styles.textLight : styles.textDark]}>{title}</Text>
      <Text style={[styles.stepDescription, isDark ? styles.mutedLight : styles.mutedDark]}>
        {description}
      </Text>
    </View>
  );
}

function CollabCard({
  icon,
  title,
  description,
  color,
  isDark,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  color: string;
  isDark: boolean;
}) {
  return (
    <View style={[styles.collabCard, isDark ? styles.cardDark : styles.cardLight]}>
      <View style={[styles.collabIconCircle, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.collabTitle, isDark ? styles.textLight : styles.textDark]}>{title}</Text>
      <Text style={[styles.collabDescription, isDark ? styles.mutedLight : styles.mutedDark]}>
        {description}
      </Text>
    </View>
  );
}

function TestimonialCard({
  quote,
  author,
  role,
  isDark,
}: {
  quote: string;
  author: string;
  role: string;
  isDark: boolean;
}) {
  return (
    <View style={[styles.testimonialCard, isDark ? styles.cardDark : styles.cardLight]}>
      <Text style={[styles.quoteGlyph, { color: BrandColors.primary }]}>"</Text>
      <Text style={[styles.quoteText, isDark ? styles.textLight : styles.textDark]}>{quote}</Text>
      <View style={styles.authorRow}>
        <View style={styles.authorAvatar}>
          <Text style={styles.authorAvatarText}>{author.charAt(0)}</Text>
        </View>
        <View>
          <Text style={[styles.authorName, isDark ? styles.textLight : styles.textDark]}>
            {author}
          </Text>
          <Text style={[styles.authorRole, isDark ? styles.mutedLight : styles.mutedDark]}>
            {role}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const bg = isDark ? styles.bgDark : styles.bgLight;

  return (
    <SafeAreaView style={[styles.safeArea, bg]}>
      <ScrollView
        style={[styles.scroll, bg]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* ---------------------------------------------------------------- */}
        {/* Hero                                                              */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.heroSection}>
          {/* Badge chip */}
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>
              Micro-collaboration platform for local businesses
            </Text>
          </View>

          {/* Headline */}
          <Text style={[styles.heroHeadline, isDark ? styles.textLight : styles.textDark]}>
            Find the perfect business partner nearby
          </Text>

          {/* Subtitle */}
          <Text style={[styles.heroSubtitle, isDark ? styles.mutedLight : styles.mutedDark]}>
            Connect with local businesses, launch joint campaigns, and grow your audience together
            — without spending a fortune on ads.
          </Text>

          {/* CTA buttons */}
          <View style={styles.heroCtas}>
            <Pressable
              style={({ pressed }) => [styles.btnPrimary, pressed && styles.btnPrimaryPressed]}
              onPress={() => router.push('/sign-up' as never)}
              accessibilityRole="button"
              accessibilityLabel="Get started free">
              <Text style={styles.btnPrimaryText}>Get started free →</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btnOutline,
                isDark ? styles.btnOutlineDark : styles.btnOutlineLight,
                pressed && styles.btnOutlinePressed,
              ]}
              onPress={() => router.push('/sign-in' as never)}
              accessibilityRole="button"
              accessibilityLabel="Watch demo">
              <Text style={[styles.btnOutlineText, isDark ? styles.textLight : styles.textDark]}>
                ▶ Watch demo
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Stats bar                                                         */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
            {STATS.map((stat) => (
              <StatCard key={stat.value} value={stat.value} label={stat.label} color={stat.color} isDark={isDark} />
            ))}
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* How it works                                                      */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.section}>
          <SectionLabel text="HOW IT WORKS" />
          <SectionHeading text="Three steps to your first collaboration" isDark={isDark} />

          <View style={styles.stepsColumn}>
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <StepCard
                key={step.title}
                step={index + 1}
                icon={step.icon}
                title={step.title}
                description={step.description}
                color={step.color}
                isDark={isDark}
              />
            ))}
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Collab types                                                      */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.section}>
          <SectionLabel text="COLLABORATION TYPES" />
          <SectionHeading text="Choose your format" isDark={isDark} />

          <View style={styles.collabGrid}>
            {COLLAB_TYPES.map((ct) => (
              <CollabCard
                key={ct.title}
                icon={ct.icon}
                title={ct.title}
                description={ct.description}
                color={ct.color}
                isDark={isDark}
              />
            ))}
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Testimonials                                                      */}
        {/* ---------------------------------------------------------------- */}
        <View style={styles.section}>
          <SectionLabel text="REVIEWS" />
          <SectionHeading text="What our partners say" isDark={isDark} />

          <View style={styles.testimonialsColumn}>
            {TESTIMONIALS.map((t) => (
              <TestimonialCard
                key={t.author}
                quote={t.quote}
                author={t.author}
                role={t.role}
                isDark={isDark}
              />
            ))}
          </View>
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Final CTA                                                         */}
        {/* ---------------------------------------------------------------- */}
        <View
          style={[
            styles.finalCtaSection,
            isDark ? styles.finalCtaDark : styles.finalCtaLight,
          ]}>
          <Text style={styles.finalCtaHeading}>
            Ready for your first collaboration?
          </Text>
          <Text style={[styles.finalCtaSubtitle, isDark ? styles.mutedLight : styles.mutedDark]}>
            Join thousands of local businesses already growing together on MicroCollab.
          </Text>

          <Pressable
            style={({ pressed }) => [styles.btnPrimary, styles.btnPrimaryLarge, pressed && styles.btnPrimaryPressed]}
            onPress={() => router.push('/sign-up' as never)}
            accessibilityRole="button"
            accessibilityLabel="Get started free">
            <Text style={[styles.btnPrimaryText, styles.btnPrimaryTextLarge]}>
              Get started free →
            </Text>
          </Pressable>

          <Text style={[styles.finalCtaNote, isDark ? styles.mutedLight : styles.mutedDark]}>
            {'✓ No credit card required  ✓ Free forever  ✓ Setup in 5 minutes'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const SCREEN_WIDTH = Dimensions.get('window').width;
const COLLAB_CARD_WIDTH = (SCREEN_WIDTH - 20 * 2 - 12) / 2; // 20px side padding each, 12px gap

const styles = StyleSheet.create({
  // Layout
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Backgrounds
  bgDark: {
    backgroundColor: '#151718',
  },
  bgLight: {
    backgroundColor: '#F8F9FA',
  },

  // Text utilities
  textLight: {
    color: '#ECEDEE',
  },
  textDark: {
    color: '#11181C',
  },
  mutedLight: {
    color: '#9BA1A6',
  },
  mutedDark: {
    color: '#687076',
  },

  // Card base styles
  cardDark: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(0,0,0,0.08)',
    borderWidth: 1,
  },

  // Section label
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: BrandColors.primary,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 10,
  },

  // Section heading
  sectionHeading: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 32,
    marginBottom: 32,
    paddingHorizontal: 8,
  },

  // Generic section wrapper
  section: {
    paddingHorizontal: 20,
    paddingVertical: 52,
  },

  // ---- Hero ----
  heroSection: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 40,
    alignItems: 'center',
  },
  heroBadge: {
    backgroundColor: BrandColors.primary + '22',
    borderColor: BrandColors.primary + '55',
    borderWidth: 1,
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 24,
  },
  heroBadgeText: {
    color: BrandColors.primary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroHeadline: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 4,
  },
  heroCtas: {
    width: '100%',
    gap: 12,
  },

  // ---- Buttons ----
  btnPrimary: {
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  btnPrimaryPressed: {
    backgroundColor: BrandColors.primaryDark,
    opacity: 0.9,
  },
  btnPrimaryLarge: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 14,
    minHeight: 58,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  btnPrimaryTextLarge: {
    fontSize: 18,
  },
  btnOutline: {
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    minHeight: 52,
  },
  btnOutlineDark: {
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  btnOutlineLight: {
    borderColor: 'rgba(0,0,0,0.18)',
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  btnOutlinePressed: {
    opacity: 0.7,
  },
  btnOutlineText: {
    fontSize: 16,
    fontWeight: '600',
  },

  // ---- Stats ----
  statsSection: {
    paddingHorizontal: 20,
    paddingVertical: 0,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
  },

  // ---- How it works steps ----
  stepsColumn: {
    gap: 16,
  },
  stepCard: {
    borderRadius: 16,
    padding: 20,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  stepIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  stepTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    lineHeight: 21,
  },

  // ---- Collab types ----
  collabGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  collabCard: {
    width: COLLAB_CARD_WIDTH,
    borderRadius: 14,
    padding: 16,
    minHeight: 130,
  },
  collabIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  collabTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  collabDescription: {
    fontSize: 12,
    lineHeight: 17,
  },

  // ---- Testimonials ----
  testimonialsColumn: {
    gap: 16,
  },
  testimonialCard: {
    borderRadius: 16,
    padding: 22,
  },
  quoteGlyph: {
    fontSize: 40,
    fontWeight: '800',
    lineHeight: 36,
    marginBottom: 10,
  },
  quoteText: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
  },
  authorRole: {
    fontSize: 12,
    marginTop: 2,
  },

  // ---- Final CTA ----
  finalCtaSection: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  finalCtaDark: {
    backgroundColor: 'rgba(124,58,237,0.18)',
    borderColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1,
  },
  finalCtaLight: {
    backgroundColor: 'rgba(124,58,237,0.08)',
    borderColor: 'rgba(124,58,237,0.20)',
    borderWidth: 1,
  },
  finalCtaHeading: {
    fontSize: 26,
    fontWeight: '800',
    color: BrandColors.primary,
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  finalCtaSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 28,
  },
  finalCtaNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 18,
  },
});
