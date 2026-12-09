import mongoose from 'mongoose';

export function getMongoUri(uri = process.env.MONGODB_URI, inDocker = process.env.DOCKER_CONTAINER === 'true') {
  if (!uri) {
    throw new Error('MONGODB_URI is required. Configure it in your .env file.');
  }

  if (inDocker) {
    return uri.replace(
      /^(mongodb:\/\/(?:[^@/]+@)?)(localhost|127\.0\.0\.1|\[::1\])(?=[:/?]|$)/i,
      '$1host.docker.internal'
    );
  }

  return uri;
}

async function connectDB() {
  await mongoose.connect(getMongoUri());
  console.log('MongoDB connected');
}

export default connectDB;
