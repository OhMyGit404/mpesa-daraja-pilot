# Daraja Pilot - M-Pesa API Simulator

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/react-18-blue)
![Tailwind](https://img.shields.io/badge/tailwind-3.0-sky)

A comprehensive React-based simulator and backend code generator for Safaricom's M-Pesa Daraja STK Push API. 

[**🚀 Live Demo / Trial**](https://daraja-pilot-700740013388.us-west1.run.app)

## 🚀 Features

- **Real-time STK Push Simulation**: Visualize the flow of an M-Pesa transaction without setting up a backend.
- **Integration Assistant**: Generate production-ready Node.js, Python, or PHP code snippets for your specific transaction parameters.
- **Error Analysis**: Instant explanations for obscure Daraja error codes.
- **Mock Sandbox**: Pre-configured with Safaricom Sandbox credentials for immediate testing.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Icons**: Lucide React
- **AI**: Google Gemini API (for code generation and error explanation)

## 📦 Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn
- A Google Gemini API Key (Get one [here](https://aistudiocdn.com/apikey))

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/ohmygit404/mpesa-daraja-pilot.git
   cd mpesa-daraja-pilot
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Environment Variables:
   Create a `.env` file in the root directory:
   ```env
   # Required for the Code Generator features
   API_KEY=your_gemini_api_key_here
   ```

4. Start the development server:
   ```bash
   npm start
   ```

## 🔒 Security Note

This project contains **publicly known** Safaricom Sandbox credentials in `constants.ts` to allow for easy testing. 

**NEVER** use real production credentials in this simulator or commit them to version control. Always use environment variables in a production application.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
