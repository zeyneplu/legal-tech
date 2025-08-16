#!/bin/bash

# Legal Tech Platform Setup Script
echo "🚀 Setting up Revolutionary Legal Tech Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt "18" ]; then
    echo "❌ Node.js version must be 18 or higher. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version $(node -v) detected"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup client
echo "📦 Setting up client application..."
cd client
npm install
cd ..

# Setup server
echo "📦 Setting up server application..."
cd server
npm install

# Copy environment file
if [ ! -f .env ]; then
    echo "📝 Creating environment configuration..."
    cp .env.example .env
    echo "⚠️  Please update the .env file with your configuration"
fi

cd ..

echo "✅ Setup complete!"
echo ""
echo "🔧 Next steps:"
echo "1. Update server/.env with your configuration"
echo "2. Make sure MongoDB is running"
echo "3. Run 'npm run dev' to start the development environment"
echo ""
echo "📚 Documentation: http://localhost:5000/api-docs"
echo "🖥️  Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:5000"
