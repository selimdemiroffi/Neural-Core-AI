import fs from 'fs';
import path from 'path';
import supabase from './api/_supabase.js';

// Environment variables are loaded from .env

async function exportTest() {
  const exportDir = "C:\\Users\\Selim\\OneDrive\\Desktop\\AI_Test_Website_Premium";
  
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }

  console.log("Veritabanından dosyalar çekiliyor...");
  const { data, error } = await supabase
    .from('project_files')
    .select('*')
    .eq('project_id', 1002);

  if (error) {
    console.error("Hata:", error);
    return;
  }

  if (data && data.length > 0) {
    data.forEach(file => {
      const filePath = path.join(exportDir, file.name);
      fs.writeFileSync(filePath, file.content);
      console.log(`Kaydedildi: ${filePath}`);
    });
    console.log(`\nBaşarılı! Masaüstünüzdeki "AI_Test_Website" klasörüne gidip index.html dosyasını tarayıcınızda açabilirsiniz.`);
  } else {
    console.log("Dosya bulunamadı.");
  }
}

exportTest();
