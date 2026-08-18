const { spawn, execSync } = require('child_process');
const path = require('path');

console.log('====================================================');
console.log('🚀 Starting DentalAge Unified Development Suite');
console.log('====================================================\n');

// Helper to open URLs in default browser
function openInBrowser(url) {
  try {
    const startCmd = process.platform === 'win32' 
      ? `start ${url}` 
      : process.platform === 'darwin' 
        ? `open ${url}` 
        : `xdg-open ${url}`;
    execSync(startCmd, { stdio: 'ignore', shell: true });
    console.log(`🌐 Opened in browser: ${url}`);
  } catch (err) {
    console.warn(`⚠️ Could not auto-open browser for ${url}:`, err.message);
  }
}

// 1. Start Express Web & API Server (Port 5000)
const serverPath = path.join(__dirname, 'server.js');
console.log('📦 [1/3] Launching Express API & Web Server (http://localhost:5000)...');
const serverProc = spawn('node', [`"${serverPath}"`], { stdio: 'inherit', shell: true });

// 2. Start Prisma Studio DB GUI (Port 5555)
console.log('🗄️ [2/3] Launching Prisma DB Studio (http://localhost:5555)...');
const studioProc = spawn('cmd.exe', ['/c', 'npx prisma studio'], { stdio: 'pipe', shell: true });

studioProc.stdout.on('data', (data) => {
  const output = data.toString();
  if (output.includes('Prisma Studio is up on') || output.includes('http://localhost:5555')) {
    console.log('✅ Prisma Studio DB is live on http://localhost:5555');
  }
});

// Auto-open Web App & Prisma Studio in browser
setTimeout(() => {
  console.log('\n🌐 Opening Web Application and Prisma Studio in Browser...');
  openInBrowser('http://localhost:5000');
  openInBrowser('http://localhost:5555');
}, 2500);

// 3. Detect USB Mobile Device, Reverse Ports, Build & Deploy Android App
setTimeout(() => {
  try {
    const adbPath = process.env.LOCALAPPDATA 
      ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe')
      : 'adb';

    console.log('\n📱 [3/3] Scanning for connected Android mobile devices via ADB USB...');
    const adbOutput = execSync(`"${adbPath}" devices`, { encoding: 'utf-8' });
    
    // Parse list of online devices
    const onlineDevices = adbOutput.split('\n')
      .map(line => line.trim().split(/\s+/))
      .filter(parts => parts.length >= 2 && parts[1] === 'device' && parts[0] !== 'List')
      .map(parts => parts[0]);

    if (onlineDevices.length > 0) {
      const targetDevice = onlineDevices[0];
      console.log(`✅ Connected USB Android device detected: [${targetDevice}]`);
      
      // Reverse port 5000 (Node Web/DB Server) & port 8000 (Python AI Backend)
      try {
        execSync(`"${adbPath}" -s ${targetDevice} reverse tcp:5000 tcp:5000`);
        execSync(`"${adbPath}" -s ${targetDevice} reverse tcp:8000 tcp:8000`);
        console.log(`🔄 Ports mapped for [${targetDevice}]: Mobile 5000/8000 -> PC localhost:5000/8000.`);
      } catch (err) {
        console.warn('⚠️ ADB port reverse warning:', err.message);
      }

      const androidDir = `C:\\Users\\hp\\OneDrive\\Desktop\\DENTALAGE-PT (2) (3)\\DENTALAGE-PT`;
      console.log(`🛠️ Building and installing DENTALAGE-PT app to phone (${targetDevice})...`);
      
      const installProc = spawn('gradlew.bat', ['installDebug'], {
        cwd: androidDir,
        env: { ...process.env, ANDROID_SERIAL: targetDevice },
        stdio: 'inherit',
        shell: true
      });
      
      installProc.on('close', (code) => {
        if (code === 0) {
          console.log('\n🎉 App installed successfully! Launching app on mobile screen...');
          try {
            execSync(`"${adbPath}" -s ${targetDevice} shell am start -n com.example.dentalagept/.MainActivity`, { stdio: 'ignore' });
            console.log('📱 DentalAge PT app launched on phone screen! Connected to backend.');
          } catch (e) {
            try {
              execSync(`"${adbPath}" -s ${targetDevice} shell monkey -p com.example.dentalagept -c android.intent.category.LAUNCHER 1`, { stdio: 'ignore' });
              console.log('📱 DentalAge PT app launched via launcher fallback.');
            } catch (err2) {
              console.warn('Could not auto-launch intent:', err2.message);
            }
          }
        } else {
          console.warn(`⚠️ Android installation finished with code ${code}. Check phone USB connection.`);
        }
      });
    } else {
      console.log('ℹ️ No USB Android phone detected. Mobile setup skipped.');
    }
  } catch (err) {
    console.log('ℹ️ ADB check skipped:', err.message);
  }
}, 3000);

// Cleanup processes on exit
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server and Prisma Studio...');
  serverProc.kill();
  studioProc.kill();
  process.exit();
});

process.on('SIGTERM', () => {
  serverProc.kill();
  studioProc.kill();
  process.exit();
});
