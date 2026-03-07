# MicroCollab Mobile App

React Native мобільний додаток для платформи MicroCollab, побудований на Expo.

## 📋 Вимоги

- Node.js >= 18
- pnpm >= 9
- Expo CLI (`npx expo` or `npm install -g expo-cli`)
- iOS: Xcode (для iOS розробки)
- Android: Android Studio (для Android розробки)

## 🚀 Установка

```bash
# 1. Встановити залежності
pnpm install

# 2. Налаштувати .env (скопіюй з .env.example)
cp .env.example .env

# 3. Запустити додаток
pnpm start
```

## 📱 Доступні команди

```bash
# Запустити на Android
pnpm android

# Запустити на iOS
pnpm ios

# Запустити веб-версію (для тестування)
pnpm web

# Запустити з Expo Go
pnpm start

# Лінтування (Biome)
pnpm lint

# Форматування (Biome)
pnpm format

# Перевірка типів (TypeScript)
pnpm type-check
```

## 📁 Структура проекту

```
src/
├── components/          # Переісні компоненти (MapView, Card, etc)
├── screens/            # Екрани додатку (Home, Matching, Chat, etc)
├── services/           # API сервіси та бізнес-логіка
├── hooks/              # Custom React hooks
├── utils/              # Утилітарні функції
├── types/              # TypeScript типи та інтерфейси
├── i18n/               # Багатомовна підтримка (6 мов)
└── db/                 # Локальне зберігання даних (SQLite)
```

## 🔧 Конфігурація

### Мап-сервіси (Mapbox)

1. Отримай токен з [Mapbox](https://account.mapbox.com/tokens)
2. Додай до `.env`:
   ```
   EXPO_PUBLIC_MAPBOX_TOKEN=pk.eyJ...
   ```

### API підключення

За замовчуванням підключається до:
- Development: `http://localhost:3001`
- Production: змінити в `.env`

## 🌍 Дослідження

### Отримання дозволу на геолокацію

```typescript
import * as Location from 'expo-location';

const { status } = await Location.requestForegroundPermissionsAsync();
if (status === 'granted') {
  const location = await Location.getCurrentPositionAsync({});
  console.log(location);
}
```

### Карти (React Native Maps)

```typescript
import MapView, { Marker } from 'react-native-maps';

<MapView style={{ flex: 1 }}>
  <Marker
    coordinate={{ latitude: 37.78825, longitude: -122.4324 }}
    title="MicroCollab"
  />
</MapView>
```

## 📦 Залежності

- **React Native**: Основна платформа
- **Expo**: Рунтайм та сервіси
- **React Navigation**: Навігація з вкладками
- **Zustand**: Управління станом
- **Zod + React Hook Form**: Валідація форм
- **Axios**: HTTP клієнт
- **TypeScript**: Типізація

## 🚨 Поточний статус

- ✅ Базова структура проекту
- ✅ TypeScript налаштування
- ✅ API сервіс (обрис)
- ✅ Типи даних
- ⏳ Імплементація екранів
- ⏳ Навігація
- ⏳ Геолокація
- ⏳ Карти інтеграція

## 📝 Наступні кроки

1. Налаштувати React Navigation
2. Створити базові екрани (Home, Matching, Chat, Profile)
3. Реалізувати автентифікацію
4. Інтегрувати з backend API
5. Додати геолокацію та карти
6. Локальне зберігання даних (SQLite)

## 🆘 Потребу?

- Документація Expo: https://docs.expo.dev
- React Native: https://reactnative.dev
- React Navigation: https://reactnavigation.org
