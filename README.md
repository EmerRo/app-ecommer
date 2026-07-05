# AppMobil

E-commerce mobile app built with **React Native (Expo)** + **NativeWind** + **Zustand**.

## Stack

- **Framework**: Expo SDK 54 + React Native 0.81
- **Routing**: Expo Router v6 (file-based)
- **State**: Zustand + TanStack React Query
- **Styling**: NativeWind (Tailwind CSS for RN)
- **Auth**: Local authentication + JWT
- **Storage**: AsyncStorage

## Commands

```bash
npm install        # install deps
npx expo start     # dev server
npx expo start --android
npx expo start --ios
```

## Project Structure

```
app/          # Expo Router pages (file-based routing)
components/   # Reusable UI components
services/     # API calls (Axios)
stores/       # Zustand stores
constants/    # Colors, config
hooks/        # Custom hooks
assets/       # Images, fonts
```
