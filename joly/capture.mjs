import puppeteer from 'puppeteer';
import path from 'path';

const pages = [
  "01_glass.html", "02_space.html", "03_minimal.html", "04_3d.html", 
  "05_ocean.html", "06_tech.html", "07_corporate.html", "08_clay.html", 
  "09_neural.html", "10_holographic.html"
];

const outDir = "C:/Users/LENOVO/.gemini/antigravity/brain/74458f29-d83a-4072-a438-11873e8f93d0/screenshots";

(async () => {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  for (const name of pages) {
    try {
      console.log(`Capturing ${name}...`);
      await page.goto(`http://127.0.0.1:5500/${name}`, { waitUntil: 'load', timeout: 10000 });
      
      // Inject script to force show all hidden elements
      await page.evaluate(() => {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
      });

      await new Promise(r => setTimeout(r, 1500));
      await page.screenshot({ path: path.join(outDir, name.replace('.html', '.png')), fullPage: true });
    } catch (e) {
      console.log(`Failed to capture ${name}: ${e.message}`);
    }
  }
  
  await browser.close();
  console.log('Done.');
})();
