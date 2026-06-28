import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), 'data.json');

// Interface declarations
interface DeceasedProfile {
  name: string;
  birthDate: string;
  deathDate: string;
  bio: string;
  imageUrl: string;
}

interface UserDua {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface Memory {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface KhatmaPart {
  partNumber: number;
  status: 'available' | 'booked' | 'read';
  readerName: string;
  completedAt?: string;
}

interface Khatma {
  id: number;
  parts: KhatmaPart[];
}

interface ArchiveKhatma {
  id: number;
  date: string;
  participantsCount: number;
}

interface ParticipantScore {
  name: string;
  partsRead: number;
}

interface CharityProject {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  progress: number; // 0 to 100
  status: 'ongoing' | 'completed' | 'planned';
  detailsUrl?: string;
}

interface AppData {
  profile: DeceasedProfile;
  duas: UserDua[];
  memories: Memory[];
  activeKhatma: Khatma;
  khatmaArchive: ArchiveKhatma[];
  leaderboard: ParticipantScore[];
  stats: {
    visitorsCount: number;
    duasCount: number;
    khatmasCount: number;
    quranReadingsCount: number;
  };
  charityProjects: CharityProject[];
}

// Default initial data
const defaultData: AppData = {
  profile: {
    name: "فقيد الشباب جمال أسامة الطراوي",
    birthDate: "2001-11-01",
    deathDate: "2026-06-20",
    bio: "فقيد الشباب الغالي جمال أسامة الطراوي، زهرة ريعان الشباب الذي رحل عن دنيانا تاركاً أثراً طيباً وذكرى عطرة في قلوب كل من عرفه. نسأل الله العلي القدير أن يتغمده بواسع رحمته ويسكنه فسيح جناته، وأن يجعل شبابه في الجنة، ويجعله شفيعاً لوالديه، ويربط على قلوب عائلته ومحبيه بالصبر والسلوان. إنا لله وإنا إليه راجعون.",
    imageUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=300&h=300"
  },
  duas: [
    { id: "1", name: "أحمد الطراوي (شقيق الفقيد)", text: "اللهم اغفر له وارحمه وعافه واعف عنه وأكرم نزله ووسع مدخله واجعل قبره روضة من رياض الجنة.", createdAt: "2026-06-25T14:30:00Z" },
    { id: "2", name: "محمد العلي", text: "اللهم ثبته عند السؤال، ونور له في قبره، واجمعه مع النبيين والصديقين والشهداء والصالحين وحسن أولئك رفيقاً.", createdAt: "2026-06-26T09:15:00Z" }
  ],
  memories: [
    { id: "1", name: "صالح جابر (جار الفقيد)", text: "كان رحمه الله خلوقاً مهذباً ومحباً للجميع، يبتسم في وجوهنا دائماً ويسأل عن أحوالنا ويسعى في الخير بقلب نقي طاهر.", createdAt: "2026-06-25T16:00:00Z" },
    { id: "2", name: "أسامة الطراوي (والد الفقيد)", text: "كان ابني وقرة عيني جمال باراً بنا، دائم الابتسامة وطيب النفس ومحبوباً من الجميع. أسأل الله العظيم أن يجعله في الفردوس الأعلى ويصبر قلوبنا على فراقه.", createdAt: "2026-06-26T11:20:00Z" }
  ],
  activeKhatma: {
    id: 121,
    parts: Array.from({ length: 30 }, (_, i) => ({
      partNumber: i + 1,
      status: i < 5 ? 'booked' : i < 10 ? 'read' : 'available',
      readerName: i < 5 ? (['أحمد', 'عبد الله', 'يوسف', 'سليمان', 'فهد'][i]) : i < 10 ? (['محمد', 'عمر', 'علي', 'عثمان', 'إبراهيم'][i - 5]) : '',
      completedAt: i >= 5 && i < 10 ? new Date(Date.now() - (10 - i) * 3600000).toISOString() : undefined
    }))
  },
  khatmaArchive: [
    { id: 120, date: "2026-06-19", participantsCount: 15 },
    { id: 119, date: "2026-06-12", participantsCount: 18 },
    { id: 118, date: "2026-06-05", participantsCount: 12 }
  ],
  leaderboard: [
    { name: "أحمد الطراوي", partsRead: 40 },
    { name: "محمد العلي", partsRead: 25 },
    { name: "محمود الصالح", partsRead: 18 },
    { name: "يوسف سليمان", partsRead: 12 },
    { name: "سعيد الحربي", partsRead: 8 }
  ],
  stats: {
    visitorsCount: 1542,
    duasCount: 385,
    khatmasCount: 120,
    quranReadingsCount: 1240
  },
  charityProjects: [
    {
      id: "mosque",
      title: "بناء مسجد باسم الفقيد",
      description: "مشروع المساهمة في بناء مسجد جامع يتسع لـ 500 مصلٍ، يشمل مصلى للنساء ومدرسة لتعليم القرآن الكريم وبئر ماء.",
      imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400&h=300",
      progress: 75,
      status: "ongoing"
    },
    {
      id: "well",
      title: "حفر بئر ارتوازية",
      description: "حفر بئر ماء ارتوازية تعمل بالطاقة الشمسية مع خزان ماء كبير وشبكة توزيع لتوفير المياه الصالحة للشرب لقرية نائية.",
      imageUrl: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=400&h=300",
      progress: 100,
      status: "completed"
    },
    {
      id: "quran",
      title: "طباعة وتوزيع المصاحف",
      description: "شراء وتوزيع مصاحف مفسرة ومترجمة لمدارس تحفيظ القرآن الكريم والمراكز الإسلامية في الدول التي تحتاج لذلك.",
      imageUrl: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&q=80&w=400&h=300",
      progress: 40,
      status: "ongoing"
    },
    {
      id: "orphan",
      title: "كفالة أيتام وطلاب علم",
      description: "تأمين الكفالة الشهرية الشاملة لعدد من الأيتام وطلاب العلم لتغطية تكاليف معيشتهم وتعليمهم ورعايتهم الصحية.",
      imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=400&h=300",
      progress: 60,
      status: "ongoing"
    }
  ]
};

// Helper functions to read/write JSON file
function readData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading data file, using defaults:', err);
  }
  // Initialize with default data if not exists or error
  writeData(defaultData);
  return defaultData;
}

function writeData(data: AppData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing data file:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Routes
  app.get('/api/data', (req, res) => {
    const data = readData();
    res.json(data);
  });

  // Increment visitor count
  app.post('/api/stats/visitor', (req, res) => {
    const data = readData();
    data.stats.visitorsCount += 1;
    writeData(data);
    res.json({ success: true, visitorsCount: data.stats.visitorsCount });
  });

  // Update profile
  app.post('/api/profile', (req, res) => {
    const data = readData();
    data.profile = { ...data.profile, ...req.body };
    writeData(data);
    res.json({ success: true, profile: data.profile });
  });

  // Reset/update stats directly
  app.post('/api/stats/update', (req, res) => {
    const data = readData();
    data.stats = { ...data.stats, ...req.body };
    writeData(data);
    res.json({ success: true, stats: data.stats });
  });

  // Add Dua
  app.post('/api/duas', (req, res) => {
    const { name, text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Dua text is required' });
    }
    const data = readData();
    const newDua: UserDua = {
      id: Date.now().toString(),
      name: name || 'فاعل خير',
      text,
      createdAt: new Date().toISOString()
    };
    data.duas.unshift(newDua);
    data.stats.duasCount += 1;
    writeData(data);
    res.json({ success: true, dua: newDua, stats: data.stats });
  });

  // Add Memory
  app.post('/api/memories', (req, res) => {
    const { name, text } = req.body;
    if (!text || !name) {
      return res.status(400).json({ error: 'Name and memory text are required' });
    }
    const data = readData();
    const newMemory: Memory = {
      id: Date.now().toString(),
      name,
      text,
      createdAt: new Date().toISOString()
    };
    data.memories.unshift(newMemory);
    writeData(data);
    res.json({ success: true, memory: newMemory });
  });

  // Book Khatma part
  app.post('/api/khatma/book', (req, res) => {
    const { partNumber, readerName } = req.body;
    if (!partNumber || !readerName) {
      return res.status(400).json({ error: 'Part number and reader name are required' });
    }
    const data = readData();
    const part = data.activeKhatma.parts.find(p => p.partNumber === partNumber);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }
    if (part.status !== 'available') {
      return res.status(400).json({ error: 'Part is already booked or read' });
    }

    part.status = 'booked';
    part.readerName = readerName;
    writeData(data);
    res.json({ success: true, activeKhatma: data.activeKhatma });
  });

  // Complete Khatma part
  app.post('/api/khatma/complete', (req, res) => {
    const { partNumber } = req.body;
    if (!partNumber) {
      return res.status(400).json({ error: 'Part number is required' });
    }
    const data = readData();
    const part = data.activeKhatma.parts.find(p => p.partNumber === partNumber);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    part.status = 'read';
    part.completedAt = new Date().toISOString();
    
    // Update stats
    data.stats.quranReadingsCount += 1;

    // Update leaderboard
    const readerName = part.readerName || 'فاعل خير';
    const leader = data.leaderboard.find(l => l.name === readerName);
    if (leader) {
      leader.partsRead += 1;
    } else {
      data.leaderboard.push({ name: readerName, partsRead: 1 });
    }
    data.leaderboard.sort((a, b) => b.partsRead - a.partsRead);

    // Check if entire Khatma is completed
    const allCompleted = data.activeKhatma.parts.every(p => p.status === 'read');
    if (allCompleted) {
      // Archive current Khatma
      const uniqueParticipants = new Set(data.activeKhatma.parts.map(p => p.readerName)).size;
      data.khatmaArchive.unshift({
        id: data.activeKhatma.id,
        date: new Date().toLocaleDateString('ar-EG'),
        participantsCount: uniqueParticipants
      });
      data.stats.khatmasCount += 1;

      // Start new Khatma
      data.activeKhatma = {
        id: data.activeKhatma.id + 1,
        parts: Array.from({ length: 30 }, (_, i) => ({
          partNumber: i + 1,
          status: 'available',
          readerName: ''
        }))
      };
    }

    writeData(data);
    res.json({ success: true, activeKhatma: data.activeKhatma, leaderboard: data.leaderboard, stats: data.stats });
  });

  // Cancel / Release Booking (Admin or user)
  app.post('/api/khatma/release', (req, res) => {
    const { partNumber } = req.body;
    if (!partNumber) {
      return res.status(400).json({ error: 'Part number is required' });
    }
    const data = readData();
    const part = data.activeKhatma.parts.find(p => p.partNumber === partNumber);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    part.status = 'available';
    part.readerName = '';
    delete part.completedAt;
    
    writeData(data);
    res.json({ success: true, activeKhatma: data.activeKhatma });
  });

  // Admin Reset active Khatma
  app.post('/api/khatma/reset', (req, res) => {
    const data = readData();
    data.activeKhatma = {
      id: data.activeKhatma.id,
      parts: Array.from({ length: 30 }, (_, i) => ({
        partNumber: i + 1,
        status: 'available',
        readerName: ''
      }))
    };
    writeData(data);
    res.json({ success: true, activeKhatma: data.activeKhatma });
  });

  // Admin Update Charity Projects
  app.post('/api/charity/update', (req, res) => {
    const projects = req.body;
    if (!Array.isArray(projects)) {
      return res.status(400).json({ error: 'Invalid projects data' });
    }
    const data = readData();
    data.charityProjects = projects;
    writeData(data);
    res.json({ success: true, charityProjects: data.charityProjects });
  });

  // Admin Delete items (duas or memories)
  app.post('/api/admin/delete-item', (req, res) => {
    const { type, id } = req.body;
    if (!type || !id) {
      return res.status(400).json({ error: 'Type and id are required' });
    }
    const data = readData();
    if (type === 'dua') {
      data.duas = data.duas.filter(d => d.id !== id);
    } else if (type === 'memory') {
      data.memories = data.memories.filter(m => m.id !== id);
    } else {
      return res.status(400).json({ error: 'Invalid type' });
    }
    writeData(data);
    res.json({ success: true, duas: data.duas, memories: data.memories });
  });

  // Vite Integration in Express
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
