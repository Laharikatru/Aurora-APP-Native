# Aurora – AI Health Companion

A premium mobile health companion built with React Native + Expo.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### 1. Install Dependencies

```bash
cd aurora-app
npm install
```

### 2. Set Up API Key

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

Get your key at: https://console.anthropic.com

### 3. Start the App

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone.

---

## 📱 Features

### ✅ Implemented
- **Intro/Onboarding** – Premium animated landing + 4-step user setup
- **Auth** – Email/password + Google/Apple sign-in (mock)
- **Home Dashboard** – Daily insight, hydration, sleep, habits, nutrition, streaks
- **Hydration Module** – Virtual bottle, quick-add, weekly chart, full log
- **Sleep Module** – Sleep logging, weekly bar chart, quality rating, history
- **Habits Module** – Create, complete, skip habits with streaks + presets
- **Nutrition Module** – Meal logging by type, macro tracking, quick-add foods
- **AI Companion** – Full chat + voice TTS with action parsing
  - Log hydration via voice/text
  - Log sleep via voice/text
  - Create habits via voice/text
  - Personalized insights based on your data
- **Profile** – Edit personal info, goals, notifications, sign out
- **Persistent Storage** – All data saved locally via AsyncStorage

### 🎙️ AI Companion Commands
Examples:
- "How am I doing today?"
- "I drank 500ml of water"
- "I slept 7 hours last night"
- "Create a habit to meditate every morning"
- "What should I focus on?"
- "Am I on track with my goals?"

---

## 🏗️ Architecture

```
aurora-app/
├── app/                   # Expo Router screens
│   ├── _layout.tsx        # Root layout
│   ├── index.tsx          # Auth redirect
│   ├── intro.tsx          # Landing/onboarding slides
│   ├── onboarding.tsx     # User profile setup
│   ├── auth/              # Login + Signup
│   ├── tabs/              # Main tab screens
│   │   ├── index.tsx      # Dashboard
│   │   ├── hydration.tsx  # Hydration tracker
│   │   ├── habits.tsx     # Habit tracker
│   │   ├── sleep.tsx      # Sleep tracker
│   │   └── profile.tsx    # Profile & settings
│   ├── companion/         # AI chat screen
│   └── nutrition/         # Nutrition tracker
├── store/                 # Zustand global state
├── services/
│   └── aiService.ts       # Anthropic API + insight generation
├── constants/
│   └── theme.ts           # Colors, typography, spacing
├── types/                 # TypeScript interfaces
└── utils/                 # Helper functions
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo 51 |
| Navigation | Expo Router (file-based) |
| State | Zustand |
| Storage | AsyncStorage |
| AI | Anthropic Claude Sonnet 4 |
| Voice Output | expo-speech |
| Animations | React Native Reanimated |
| UI | Custom components + LinearGradient |

## 📦 Building APK

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for Android
eas build --platform android --profile preview
```

## 🔑 Notes

- Replace `YOUR_API_KEY_HERE` in `services/aiService.ts` with your actual Anthropic API key
- Or set `EXPO_PUBLIC_ANTHROPIC_API_KEY` in `.env`
- Voice-to-text requires additional integration (expo-speech-recognition) for full STT support
- All health data is stored locally on device

## 📄 License

MIT – Built for Aurora Health Hackathon
