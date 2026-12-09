import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { User, Sector, Site, Intervention, initModels } from '../models/index.js';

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
  {
    name: 'Client Demo 2',
    email: 'client2@geoassist.test',
    password: 'Client123!',
    role: 'client',
  },
  {
    name: 'Technicien Demo 2',
    email: 'technicien2@geoassist.test',
    password: 'Technicien123!',
    role: 'technicien',
  },
];

const sectors = [
  { code: 'ELEC', label: 'Electricite', isActive: true },
  { code: 'PLOMB', label: 'Plomberie', isActive: true },
  { code: 'CLIM', label: 'Climatisation', isActive: false },
];

// Adresses fictives et positions de demonstration autour de Casablanca.
const sites = [
  {
    name: 'Site Centre',
    clientEmail: 'client@geoassist.test',
    sectorCode: 'ELEC',
    address: 'Adresse de demonstration 1, Casablanca',
    location: { type: 'Point', coordinates: [-7.5898, 33.5731] },
  },
  {
    name: 'Site Nord',
    clientEmail: 'client@geoassist.test',
    sectorCode: 'PLOMB',
    address: 'Adresse de demonstration 2, Casablanca',
    location: { type: 'Point', coordinates: [-7.5850, 33.6000] },
  },
  {
    name: 'Site Sud',
    clientEmail: 'client@geoassist.test',
    sectorCode: 'ELEC',
    address: 'Adresse de demonstration 3, Casablanca',
    location: { type: 'Point', coordinates: [-7.6000, 33.5400] },
  },
  {
    name: 'Site Est',
    clientEmail: 'client2@geoassist.test',
    sectorCode: 'PLOMB',
    address: 'Adresse de demonstration 4, Casablanca',
    location: { type: 'Point', coordinates: [-7.5400, 33.5750] },
  },
  {
    name: 'Site Ouest',
    clientEmail: 'client2@geoassist.test',
    sectorCode: 'ELEC',
    address: 'Adresse de demonstration 5, Casablanca',
    location: { type: 'Point', coordinates: [-7.6500, 33.5800] },
  },
  {
    name: 'Site Peripherie',
    clientEmail: 'client2@geoassist.test',
    sectorCode: 'CLIM',
    address: 'Adresse de demonstration 6, Casablanca',
    location: { type: 'Point', coordinates: [-7.4000, 33.6800] },
  },
];

const interventions = [
  { title: 'Prise en panne', siteName: 'Site Centre', status: 'a_prendre_en_charge' },
  { title: 'Fuite sous le lavabo', siteName: 'Site Nord', status: 'a_prendre_en_charge' },
  { title: 'Eclairage a verifier', siteName: 'Site Sud', status: 'a_prendre_en_charge' },
  { title: 'Robinet a remplacer', siteName: 'Site Est', status: 'a_prendre_en_charge' },
  { title: 'Disjoncteur a verifier', siteName: 'Site Ouest', status: 'a_prendre_en_charge' },
  { title: 'Climatisation bruyante', siteName: 'Site Peripherie', status: 'a_prendre_en_charge' },
  { title: 'Interrupteur casse', siteName: 'Site Centre', status: 'affectee', technicianEmail: 'technicien@geoassist.test' },
  { title: 'Canalisation bouchee', siteName: 'Site Est', status: 'en_cours', technicianEmail: 'technicien2@geoassist.test' },
  { title: 'Lampe remplacee', siteName: 'Site Sud', status: 'terminee', technicianEmail: 'technicien@geoassist.test', duration: 30 },
  { title: 'Tableau electrique repare', siteName: 'Site Ouest', status: 'terminee', technicianEmail: 'technicien2@geoassist.test', duration: 90 },
];

async function seed() {
  try {
    await connectDB();
    await initModels();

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

    for (const sector of sectors) {
      const existingSector = await Sector.findOne({ code: sector.code });
      if (existingSector) continue;

      await Sector.create(sector);
      console.log(`Secteur cree : ${sector.label}`);
    }

    for (const { clientEmail, sectorCode, ...site } of sites) {
      const client = await User.findOne({ email: clientEmail });
      const sector = await Sector.findOne({ code: sectorCode });
      const existingSite = await Site.findOne({ name: site.name });

      if (existingSite) {
        // Completer les anciens sites de demonstration sans ecraser leurs donnees.
        if (!existingSite.client || !existingSite.sector) {
          existingSite.client = existingSite.client || client._id;
          existingSite.sector = existingSite.sector || sector._id;
          await existingSite.save();
        }
        continue;
      }

      await Site.create({ ...site, client: client._id, sector: sector._id });
      console.log(`Site cree : ${site.name}`);
    }

    for (const intervention of interventions) {
      const site = await Site.findOne({ name: intervention.siteName });
      const existingIntervention = await Intervention.findOne({ title: intervention.title, site: site._id });
      if (existingIntervention) continue;

      const technician = intervention.technicianEmail
        ? await User.findOne({ email: intervention.technicianEmail })
        : null;
      const createdAt = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const history = [{ status: 'a_prendre_en_charge', actor: site.client, at: createdAt }];
      let startedAt = null;
      let completedAt = null;

      if (technician) {
        history.push({ status: 'affectee', actor: technician._id, at: new Date(createdAt.getTime() + 5 * 60000) });
      }
      if (intervention.status === 'en_cours' || intervention.status === 'terminee') {
        startedAt = new Date(createdAt.getTime() + 10 * 60000);
        history.push({ status: 'en_cours', actor: technician._id, at: startedAt });
      }
      if (intervention.status === 'terminee') {
        completedAt = new Date(createdAt.getTime() + intervention.duration * 60000);
        history.push({ status: 'terminee', actor: technician._id, at: completedAt });
      }

      await Intervention.create({
        title: intervention.title,
        description: `Signalement de demonstration : ${intervention.title}.`,
        client: site.client,
        sector: site.sector,
        site: site._id,
        location: site.location.toObject(),
        status: intervention.status,
        technician: technician?._id || null,
        startedAt,
        completedAt,
        history,
        createdAt,
      });
      console.log(`Intervention creee : ${intervention.title}`);
    }

    console.log('Seed termine : utilisateurs, secteurs, sites et interventions.');
  } catch (error) {
    console.error('Echec du seeding :', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error('Echec de la fermeture MongoDB :', error.message);
  process.exitCode = 1;
});
