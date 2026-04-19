# ⚡ AutoApply

**AutoApply** is a premium mobile application designed to streamline and automate the job application process. By monitoring your favorite companies' career pages and pre-filling applications with your professional data, AutoApply helps you apply faster and land your dream job sooner.

---

## ✨ Key Features

- **🚀 Smart Automation Engine**: Periodically scans tracked companies for new job openings matching your preferred roles.
- **📄 Pro Profile Management**: Multi-step setup to manage your professional details, resume, and LinkedIn-imported data.
- **🏢 Custom Company Tracking**: Track companies from our curated database or add any custom career page URL.
- **🎯 Intelligent Role Matching**: Select specific roles (e.g., "Frontend Engineer", "Product Manager") you want to monitor for each company.
- **🛠️ One-Click Review & Apply**: Automated pre-filling of application forms. Review the data once and submit with a single tap.
- **🕒 Application History**: Keep track of all your applied jobs with a built-in 15-day retention policy for a clean workspace.
- **🔔 Real-time Notifications**: Get notified instantly when a new job match is found and ready for review.
- **🛡️ Privacy First**: Your professional data is stored locally on your device using secure storage.

---

## 🛠️ Tech Stack

- **Framework**: [Expo](https://expo.dev) / [React Native](https://reactnative.dev/)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing)
- **Styling**: Custom Design System (Gradients, Glassmorphism, Premium Dark UI)
- **State Management**: React Context API + Reducers
- **Animations**: Reanimated & Native Animated API
- **Storage**: AsyncStorage for persistent local data

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS version)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo Go](https://expo.dev/go) app on your mobile device (optional, but recommended for physical device testing)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/auto-apply.git
   cd auto-apply
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npx expo start
   ```

### Running the App

- **Android**: Press `a` in the terminal or use an Android Emulator.
- **iOS**: Press `i` in the terminal or use the iOS Simulator (macOS only).
- **Web**: Press `w` to open in your browser.
- **Physical Device**: Scan the QR code with the Expo Go app.

---

## 📖 How to Use

### 1. Set Up Your Profile
Upon first launch, you'll be guided through a setup process. Enter your contact details, upload your resume (simulated), and provide your LinkedIn data to build your professional profile.

### 2. Track Companies
Navigate to the **Companies** tab. You can:
- Browse recommended companies based on your industry.
- Search for specific companies in our database.
- Add a custom company by entering its name and career page URL.
- Select the specific **Roles** you want to track for each company.

### 3. Review Applications
When the automation engine finds a match (either through the 2-hour background scan or a manual scan), you'll find it in the **Applications** tab.
- Tap a pending application to see how your data was pre-filled.
- Edit any details if necessary.
- Tap **Submit Application** to complete the process.

### 4. Manage History
Once applied, jobs move to the **History** tab. You can track when you applied and review the job details. Applications older than 15 days are automatically archived to keep your list focused on active leads.

---

## 📱 Project Structure

- `app/`: Main application screens and routing logic.
- `components/`: UI components library (Buttons, Cards, Inputs, etc.).
- `context/`: Global state management via AppContext.
- `services/`: Core logic for the Job Engine, Recommendations, and Notifications.
- `constants/`: Theme configuration, mock data, and static content.
- `types/`: TypeScript definitions for the entire project.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ for job seekers everywhere.
