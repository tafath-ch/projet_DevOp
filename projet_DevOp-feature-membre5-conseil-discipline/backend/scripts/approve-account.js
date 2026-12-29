// Usage : npm run approve -- email@exemple.com MEMBRE_CONSEIL
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const ROLES = ['MEMBRE_CONSEIL', 'PERSONNEL_ADMINISTRATIF', 'RESPONSABLE_DEPARTEMENT'];
const [email, role] = process.argv.slice(2);

if (!email || !ROLES.includes(role) || !process.env.MONGO_URI) {
  console.error(`Usage : npm run approve -- <email> <${ROLES.join('|')}> (MONGO_URI requis dans .env)`);
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await mongoose.connection.collection('conseil_respo').updateOne(
    { email: email.trim().toLowerCase() },
    { $set: { actif: true, roles: [role] } }
  );
  console.log(result.matchedCount ? `Compte approuvé : ${role}` : 'Aucun compte trouvé avec cet e-mail.');
  if (!result.matchedCount) process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
