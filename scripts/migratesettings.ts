import mongoose from 'mongoose';
import { UserSettings } from '../src/lib/server/models/userSettings';
import { DEFAULT_SETTINGS } from '../src/lib/settings';

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);

  const fields = Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[];

  for (const field of fields) {
    const res = await UserSettings.updateMany(
      { [field]: { $exists: false } },
      { $set: { [field]: DEFAULT_SETTINGS[field] } }
    );
    console.log(`${field}: matched ${res.matchedCount}, modified ${res.modifiedCount}`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});