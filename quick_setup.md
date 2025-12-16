# Backend
mkdir backend && cd backend
npm init -y
npm install express cors dotenv bcryptjs jsonwebtoken mongoose express-validator helmet morgan compression
npm install -D nodemon

# Create .env file with your MongoDB URI
# Copy all the backend files from the artifact

npm run dev  # Runs on port 5000

# Frontend (in your Next.js project)
# Add NEXT_PUBLIC_API_URL=http://localhost:5000/api to .env.local
# Copy the frontend API files to your lib/ directory
npm run dev  # Runs on port 3000