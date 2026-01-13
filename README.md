# SMAFA: Social Media for Animal Fostering ✨

SMAFA is a multi-user social media platform designed to help foster animals find their forever homes. Foster parents can create beautiful, dedicated pages for their animals, complete with AI-generated captions that are witty and endearing to boost adoption interest.

## 🚀 Features

- **Social Media Feed**: A public feed showcasing animals looking for homes.
- **Animal Management**: Foster parents can log in to manage their animals.
- **AI Captions**: Automatically generates heart-warming and entertaining captions using AWS Bedrock (Claude 3 Haiku).
- **Camera Integration**: Take photos directly from your browser or upload existing files.
- **Premium Design**: Modern glassmorphic UI with smooth animations and responsive layout.

## 🛠️ Tech Stack

- **Framework**: [SST Ion (v3)](https://sst.dev/)
- **Frontend**: [React](https://reactjs.org/) with [Vite](https://vitejs.dev/)
- **Infrastructure**: AWS
  - **Cognito**: Authentication
  - **DynamoDB**: Scalable NoSQL database
  - **S3**: Secure image storage
  - **Bedrock**: AI-powered captioning (Claude 3 Haiku)
  - **CloudFront**: Global content delivery for the web app

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- AWS Account with credentials configured locally
- AWS Bedrock model access enabled (specifically Claude 3 Haiku)

### Local Development

1. **Clone the repository**:
   ```bash
   git clone https://github.com/kristianjackson/SMAFA.git
   cd SMAFA
   ```

2. **Install dependencies**:
   ```bash
   npm install
   cd web
   npm install
   cd ..
   ```

3. **Start SST Dev**:
   ```bash
   npx sst dev
   ```
   This will start the backend and provide the frontend URL.

## 📄 License

This project is licensed under the MIT License.