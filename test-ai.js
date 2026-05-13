import handler from './api/generate-project.js';

// Environment variables are loaded from .env
const req = {
  method: 'POST',
  body: {
    project_id: 1002, // Premium Test ID
    title: 'Premium Onepage Portfolio',
    detailed_prompt: 'A modern, premium one-page portfolio website. It must have stunning dark-mode aesthetics, glassmorphism elements, vibrant neon purple/cyan gradients, and smooth scroll animations. Ensure buttons have interactive hover states.'
  }
};

const res = {
  setHeader: () => {},
  status: function(code) {
    this.statusCode = code;
    return this;
  },
  json: function(data) {
    console.log("=== API YANITI ===");
    console.log("Status Kodu:", this.statusCode);
    if (data.files) {
      console.log(`Başarıyla ${data.files.length} dosya üretildi:`);
      data.files.forEach(f => {
        console.log(`\n--- ${f.name} ---`);
        console.log(f.content.substring(0, 150) + '...\n');
      });
    } else {
      console.log("Hata/Yanıt:", data);
    }
  },
  end: function() {}
};

console.log("Yapay zeka (GPT-4o-mini) web sitesini kodluyor, lütfen bekleyin...");
handler(req, res).then(() => console.log('Test Tamamlandı.')).catch(console.error);
