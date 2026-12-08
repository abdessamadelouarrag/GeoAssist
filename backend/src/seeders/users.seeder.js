import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const users = [
  {
    name: 'Client Demo',
    email: 'client@geoassist.test',
    password: 'Client123!',
    role: 'client',
  },
  {
    name: 'Technicien Demo',
    email: 'technicien@geoassist.test',
    password: 'Technicien123!',
    role: 'technicien',
  },
];

async function seedUsers() {
  try {
    await connectDB();

    for (const user of users) {
      const existingUser = await User.findOne({ email: user.email });

      if (existingUser) {
        if (existingUser.role !== user.role) {
          throw new Error(`Role different pour le compte existant : ${user.email}`);
        }

        console.log(`Compte deja existant : ${user.email}`);
        continue;
      }

      const password = await bcrypt.hash(user.password, 10);
      await User.create({ ...user, password });
      console.log(`Compte ${user.role} cree : ${user.email}`);
    }
  } catch (error) {
    console.error('Echec du seeding :', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedUsers().catch((error) => {
  console.error('Echec de la fermeture MongoDB :', error.message);
  process.exitCode = 1;
});
