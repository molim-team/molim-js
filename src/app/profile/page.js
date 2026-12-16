import fs from 'fs/promises';
import path from 'path';
import ProfileClient from './ProfileClient';

export default async function ProfilePage() {
  let scholarships = [];

  try {
    const filePath = path.join(process.cwd(), 'public', 'scholarships.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(fileContent);
    if (Array.isArray(parsed)) {
      scholarships = parsed.map((s) => ({
        id: s.id,
        name: s.name,
        country: s.country || '',
        degree: s.degree || '',
        deadline: s.deadline || '',
        open_date: s.open_date || '',
        open: s.open,
        benefits: Array.isArray(s.benefits) ? s.benefits : [],
        description: s.description || '',
        notes: s.notes || '',
      }));
    }
  } catch (error) {
    console.error('Failed to load scholarships for profile page:', error);
  }

  return <ProfileClient scholarships={scholarships} />;
}
